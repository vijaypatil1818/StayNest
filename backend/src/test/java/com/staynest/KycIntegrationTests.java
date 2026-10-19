package com.staynest;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.staynest.entity.Room;
import com.staynest.repository.RoomRepository;
import com.staynest.service.KycService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.lang.reflect.Method;
import java.nio.charset.StandardCharsets;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class KycIntegrationTests {

    static final String VALID = "2345 6789 0127";      // Verhoeff-valid
    static final String BAD_CHECKSUM = "2345 6789 0128";
    static final byte[] PDF = "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF".getBytes(StandardCharsets.US_ASCII);

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired RoomRepository rooms;

    String tenant, owner, owner2, admin;

    String token(String email, String pw) throws Exception {
        String body = mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", email, "password", pw))))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return "Bearer " + json.readTree(body).get("token").asText();
    }

    @BeforeEach
    void setUp() throws Exception {
        tenant = token("tenant@staynest.com", "Tenant@123");
        owner = token("owner@staynest.com", "Owner@123");
        owner2 = token("owner2@staynest.com", "Owner2@123");
        admin = token("admin@staynest.com", "Admin@123");
    }

    JsonNode upload(String number, byte[] data, int expectStatus) throws Exception {
        String body = mvc.perform(multipart("/api/v1/kyc/aadhaar")
                        .file(new MockMultipartFile("file", "aadhaar.pdf", "application/pdf", data))
                        .param("number", number).header("Authorization", tenant))
                .andExpect(status().is(expectStatus)).andReturn().getResponse().getContentAsString();
        return json.readTree(body);
    }

    /** Give the demo tenant a booking in owner@'s PG, which is what lets that owner review their KYC. */
    void bookWithOwner() throws Exception {
        Room room = rooms.findAll().stream()
                .filter(r -> r.getRoomNumber().equals("A-101") && r.getPg().getOwner().getEmail().equals("owner@staynest.com"))
                .findFirst().orElseThrow();
        mvc.perform(post("/api/v1/bookings").header("Authorization", tenant).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("pgId", room.getPg().getId(), "roomId", room.getId(), "moveInDate", "2026-12-01"))))
                .andExpect(status().isCreated());
    }

    @Test
    @DisplayName("Aadhaar number validation: 12 digits, first digit 2-9, Verhoeff check digit")
    void aadhaarChecksum() throws Exception {
        Method m = KycService.class.getDeclaredMethod("isValidAadhaar", String.class);
        m.setAccessible(true);
        assertThat((boolean) m.invoke(null, "234567890127")).isTrue();
        assertThat((boolean) m.invoke(null, "234567890128")).isFalse();   // one digit off
        assertThat((boolean) m.invoke(null, "134567890127")).isFalse();   // cannot start with 1
        assertThat((boolean) m.invoke(null, "23456789012")).isFalse();    // 11 digits
        assertThat((boolean) m.invoke(null, "23456789012a")).isFalse();
    }

    @Test
    @DisplayName("Tenant uploads a valid PDF: stored PENDING with only the last 4 digits exposed")
    void uploadValid() throws Exception {
        JsonNode r = upload(VALID, PDF, 200);
        assertThat(r.get("status").asText()).isEqualTo("PENDING");
        assertThat(r.get("numberMasked").asText()).isEqualTo("XXXX-XXXX-0127");
        assertThat(r.toString()).doesNotContain("23456789");

        mvc.perform(get("/api/v1/kyc/aadhaar/me").header("Authorization", tenant))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    @DisplayName("Rejected automatically: bad checksum, and a non-PDF file named .pdf")
    void automaticRejections() throws Exception {
        assertThat(upload(BAD_CHECKSUM, PDF, 400).get("message").asText()).contains("checksum");
        assertThat(upload(VALID, "<html>not a pdf</html>".getBytes(), 400).get("message").asText()).contains("not a PDF");
        mvc.perform(get("/api/v1/kyc/aadhaar/me").header("Authorization", tenant))
                .andExpect(jsonPath("$.status").value("NOT_SUBMITTED"));
    }

    @Test
    @DisplayName("Owner of the tenant's PG verifies; another owner and the tenant cannot")
    void reviewIsScoped() throws Exception {
        bookWithOwner();
        long id = upload(VALID, PDF, 200).get("id").asLong();

        mvc.perform(get("/api/v1/kyc/aadhaar").header("Authorization", owner))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].id").value(id));
        mvc.perform(get("/api/v1/kyc/aadhaar").header("Authorization", owner2))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));

        mvc.perform(get("/api/v1/kyc/aadhaar/" + id + "/file").header("Authorization", owner))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_PDF))
                .andExpect(content().bytes(PDF));
        mvc.perform(get("/api/v1/kyc/aadhaar/" + id + "/file").header("Authorization", owner2))
                .andExpect(status().isForbidden());

        String verify = json.writeValueAsString(Map.of("status", "VERIFIED"));
        mvc.perform(patch("/api/v1/kyc/aadhaar/" + id).header("Authorization", tenant)
                .contentType(MediaType.APPLICATION_JSON).content(verify)).andExpect(status().isForbidden());
        mvc.perform(patch("/api/v1/kyc/aadhaar/" + id).header("Authorization", owner2)
                .contentType(MediaType.APPLICATION_JSON).content(verify)).andExpect(status().isForbidden());
        mvc.perform(patch("/api/v1/kyc/aadhaar/" + id).header("Authorization", owner)
                        .contentType(MediaType.APPLICATION_JSON).content(verify))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("VERIFIED"));

        mvc.perform(get("/api/v1/kyc/aadhaar/me").header("Authorization", tenant))
                .andExpect(jsonPath("$.status").value("VERIFIED"));
    }

    @Test
    @DisplayName("Rejecting needs a reason; re-uploading sends it back to PENDING")
    void rejectAndResubmit() throws Exception {
        long id = upload(VALID, PDF, 200).get("id").asLong();
        mvc.perform(patch("/api/v1/kyc/aadhaar/" + id).header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("status", "REJECTED")))).andExpect(status().isBadRequest());
        mvc.perform(patch("/api/v1/kyc/aadhaar/" + id).header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("status", "REJECTED", "reason", "Photo unreadable"))))
                .andExpect(jsonPath("$.status").value("REJECTED")).andExpect(jsonPath("$.rejectReason").value("Photo unreadable"));

        assertThat(upload(VALID, PDF, 200).get("status").asText()).isEqualTo("PENDING");
    }

    @Test
    @DisplayName("Owners cannot submit Aadhaar KYC")
    void onlyTenantsUpload() throws Exception {
        mvc.perform(multipart("/api/v1/kyc/aadhaar").file(new MockMultipartFile("file", "a.pdf", "application/pdf", PDF))
                .param("number", VALID).header("Authorization", owner)).andExpect(status().isForbidden());
    }

    JsonNode uploadAs(String auth, String type, String number, Long tenantId, int expect) throws Exception {
        var req = multipart("/api/v1/kyc/" + type)
                .file(new MockMultipartFile("file", type + ".pdf", "application/pdf", PDF))
                .param("number", number).header("Authorization", auth);
        if (tenantId != null) req.param("tenantId", String.valueOf(tenantId));
        return json.readTree(mvc.perform(req).andExpect(status().is(expect)).andReturn().getResponse().getContentAsString());
    }

    long tenantId() throws Exception {
        return json.readTree(mvc.perform(get("/api/v1/auth/me").header("Authorization", tenant))
                .andReturn().getResponse().getContentAsString()).get("id").asLong();
    }

    @Test
    @DisplayName("PAN: official format with P (individual) as the 4th letter; stored masked; owner verifies")
    void panFlow() throws Exception {
        assertThat(uploadAs(tenant, "pan", "ABCDE1234F", null, 400).get("message").asText()).contains("Invalid PAN"); // 4th letter D, not P
        assertThat(uploadAs(tenant, "pan", "ABCP1234F", null, 400).get("message").asText()).contains("Invalid PAN");  // too short
        JsonNode r = uploadAs(tenant, "pan", "abcpe1234f", null, 200);
        assertThat(r.get("status").asText()).isEqualTo("PENDING");
        assertThat(r.get("numberMasked").asText()).isEqualTo("XXXXXX234F");

        bookWithOwner();
        mvc.perform(patch("/api/v1/kyc/pan/" + r.get("id").asLong()).header("Authorization", owner)
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("status", "VERIFIED"))))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("VERIFIED"));
        // a PAN document id is not reachable through the aadhaar path
        mvc.perform(get("/api/v1/kyc/aadhaar/" + r.get("id").asLong() + "/file").header("Authorization", owner))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Police verification: recorded by the tenant's own owner, never by the tenant or another owner")
    void policeFlow() throws Exception {
        long tid = tenantId();
        uploadAs(tenant, "police", "POL/KOTHRUD/2026/1", tid, 403);
        uploadAs(owner, "police", "POL/KOTHRUD/2026/1", tid, 403);  // no booking with this owner yet
        bookWithOwner();
        uploadAs(owner2, "police", "POL/KOTHRUD/2026/1", tid, 403); // a different owner
        uploadAs(owner, "police", "x", tid, 400);                   // reference too short
        JsonNode r = uploadAs(owner, "police", "POL/KOTHRUD/2026/8942", tid, 200);
        assertThat(r.get("status").asText()).isEqualTo("VERIFIED");
        assertThat(r.get("numberMasked").asText()).isEqualTo("POL/KOTHRUD/2026/8942");

        mvc.perform(get("/api/v1/kyc/me").header("Authorization", tenant)).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[?(@.docType=='POLICE')].status").value("VERIFIED"))
                .andExpect(jsonPath("$[?(@.docType=='PAN')].status").value("NOT_SUBMITTED"));
    }

    @Test
    @DisplayName("Registry: fullyVerified only when Aadhaar, PAN and police are all VERIFIED; scoped per owner")
    void registry() throws Exception {
        bookWithOwner();
        long tid = tenantId();
        long a = upload(VALID, PDF, 200).get("id").asLong();
        long p = uploadAs(tenant, "pan", "ABCPE1234F", null, 200).get("id").asLong();
        uploadAs(owner, "police", "POL/KOTHRUD/2026/8942", tid, 200);

        String verify = json.writeValueAsString(Map.of("status", "VERIFIED"));
        mvc.perform(patch("/api/v1/kyc/aadhaar/" + a).header("Authorization", owner).contentType(MediaType.APPLICATION_JSON).content(verify));
        String sel = "$[?(@.email=='tenant@staynest.com')].fullyVerified";
        mvc.perform(get("/api/v1/kyc/tenants").header("Authorization", owner)).andExpect(jsonPath(sel).value(false));
        mvc.perform(patch("/api/v1/kyc/pan/" + p).header("Authorization", owner).contentType(MediaType.APPLICATION_JSON).content(verify));
        mvc.perform(get("/api/v1/kyc/tenants").header("Authorization", owner)).andExpect(jsonPath(sel).value(true));

        mvc.perform(get("/api/v1/kyc/tenants").header("Authorization", owner2))
                .andExpect(jsonPath("$[?(@.email=='tenant@staynest.com')]").isEmpty());
        mvc.perform(get("/api/v1/kyc/tenants").header("Authorization", tenant)).andExpect(status().isForbidden());
    }
}
