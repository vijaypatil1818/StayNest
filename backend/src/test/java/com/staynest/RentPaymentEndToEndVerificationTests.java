package com.staynest;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.staynest.dto.*;
import com.staynest.entity.*;
import com.staynest.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
public class RentPaymentEndToEndVerificationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private RentPaymentRepository rentPaymentRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private PgPropertyRepository pgRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private String adminToken;
    private String owner1Token;
    private String owner2Token;
    private String tenant1Token;
    private String tenant2Token;

    private User admin;
    private User owner1;
    private User owner2;
    private User tenant1;
    private User tenant2;

    private PgProperty pg1;
    private Room room1;
    private Booking booking1;

    private PgProperty pg2;
    private Room room2;
    private Booking booking2;

    private String obtainToken(String email, String password) throws Exception {
        LoginRequest req = new LoginRequest(email, password);
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        return root.get("token").asText();
    }

    @BeforeEach
    void setUp() throws Exception {
        adminToken = obtainToken("admin@staynest.com", "Admin@123");
        owner1Token = obtainToken("owner@staynest.com", "Owner@123");
        owner2Token = obtainToken("owner2@staynest.com", "Owner2@123");
        tenant1Token = obtainToken("tenant@staynest.com", "Tenant@123");

        admin = userRepository.findByEmail("admin@staynest.com").orElseThrow();
        owner1 = userRepository.findByEmail("owner@staynest.com").orElseThrow();
        owner2 = userRepository.findByEmail("owner2@staynest.com").orElseThrow();
        tenant1 = userRepository.findByEmail("tenant@staynest.com").orElseThrow();

        tenant2 = userRepository.findByEmail("tenant2@staynest.com").orElseGet(() -> {
            User t = new User();
            t.setName("Tenant Two");
            t.setEmail("tenant2@staynest.com");
            t.setPhone("+91 92222 33333");
            t.setRole(UserRole.TENANT);
            return t;
        });
        tenant2.setPassword(passwordEncoder.encode("Tenant@123"));
        tenant2 = userRepository.save(tenant2);
        tenant2Token = obtainToken("tenant2@staynest.com", "Tenant@123");

        // PG1 & Room1 (Owner 1)
        List<PgProperty> pgs1 = pgRepository.findByOwnerId(owner1.getId());
        pg1 = pgs1.get(0);
        List<Room> rooms1 = roomRepository.findByPgId(pg1.getId());
        room1 = rooms1.get(0);

        booking1 = new Booking(tenant1, room1, pg1,
                LocalDate.now().minusDays(30), LocalDate.now().minusDays(25),
                BigDecimal.valueOf(8000), BigDecimal.valueOf(16000), BigDecimal.valueOf(24000));
        booking1.setStatus(BookingStatus.APPROVED);
        booking1 = bookingRepository.save(booking1);

        // PG2 & Room2 (Owner 2)
        List<PgProperty> pgs2 = pgRepository.findByOwnerId(owner2.getId());
        pg2 = pgs2.get(0);
        List<Room> rooms2 = roomRepository.findByPgId(pg2.getId());
        room2 = rooms2.get(0);

        booking2 = new Booking(tenant2, room2, pg2,
                LocalDate.now().minusDays(30), LocalDate.now().minusDays(25),
                BigDecimal.valueOf(9500), BigDecimal.valueOf(19000), BigDecimal.valueOf(28500));
        booking2.setStatus(BookingStatus.APPROVED);
        booking2 = bookingRepository.save(booking2);
    }

    // 1. ADMIN SCENARIO
    @Test
    @DisplayName("E2E Scenario 1: Admin logs in, views invoices, creates invoice, verifies amounts")
    void testAdminScenario() throws Exception {
        // Step 1: Admin lists existing invoices
        mockMvc.perform(get("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());

        // Step 2: Admin creates rent invoice
        RentPaymentRequest req = new RentPaymentRequest(
                tenant1.getId(), booking1.getId(), pg1.getId(), room1.getId(),
                "October", 2026, BigDecimal.valueOf(8000.00),
                BigDecimal.valueOf(500.00), BigDecimal.valueOf(400.00),
                null, LocalDate.now().plusDays(10)
        );

        MvcResult createResult = mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.totalAmount").value(8900.00))
                .andExpect(jsonPath("$.paidAmount").value(0.00))
                .andExpect(jsonPath("$.pendingAmount").value(8900.00))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn();

        JsonNode createdNode = objectMapper.readTree(createResult.getResponse().getContentAsString());
        Long createdId = createdNode.get("id").asLong();

        // Step 3: Verify invoice exists in MySQL backend repository
        RentPayment persisted = rentPaymentRepository.findById(createdId).orElseThrow();
        assertThat(persisted.getTotalAmount()).isEqualByComparingTo(BigDecimal.valueOf(8900.00));
        assertThat(persisted.getPendingAmount()).isEqualByComparingTo(BigDecimal.valueOf(8900.00));
        assertThat(persisted.getPaidAmount()).isEqualByComparingTo(BigDecimal.ZERO);
    }

    // 2. OWNER SCENARIO
    @Test
    @DisplayName("E2E Scenario 2: Owner logs in, views PG invoices, creates invoice, cross-owner check")
    void testOwnerScenario() throws Exception {
        // Step 1: Owner 1 views invoices (gets own PG invoices)
        mockMvc.perform(get("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + owner1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());

        // Step 2: Owner 1 creates invoice for Tenant 1 on PG 1
        RentPaymentRequest req = new RentPaymentRequest(
                tenant1.getId(), booking1.getId(), pg1.getId(), room1.getId(),
                "November", 2026, BigDecimal.valueOf(8000.00),
                BigDecimal.valueOf(600.00), BigDecimal.valueOf(400.00),
                null, LocalDate.now().plusDays(15)
        );

        MvcResult createRes = mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + owner1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalAmount").value(9000.00))
                .andReturn();

        Long inv1Id = objectMapper.readTree(createRes.getResponse().getContentAsString()).get("id").asLong();

        // Step 3: Owner 2 creates an invoice for Tenant 2 on PG 2
        RentPaymentRequest req2 = new RentPaymentRequest(
                tenant2.getId(), booking2.getId(), pg2.getId(), room2.getId(),
                "November", 2026, BigDecimal.valueOf(9500.00),
                BigDecimal.valueOf(500.00), BigDecimal.valueOf(300.00),
                null, LocalDate.now().plusDays(15)
        );

        MvcResult createRes2 = mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + owner2Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req2)))
                .andExpect(status().isCreated())
                .andReturn();

        Long inv2Id = objectMapper.readTree(createRes2.getResponse().getContentAsString()).get("id").asLong();

        // Step 4: Verify Owner 1 cannot access Owner 2's invoice
        mockMvc.perform(get("/api/v1/rent-payments/" + inv2Id)
                        .header("Authorization", "Bearer " + owner1Token))
                .andExpect(status().isForbidden());

        // Verify Owner 2 cannot access Owner 1's invoice
        mockMvc.perform(get("/api/v1/rent-payments/" + inv1Id)
                        .header("Authorization", "Bearer " + owner2Token))
                .andExpect(status().isForbidden());
    }

    // 3. TENANT SCENARIO: View own invoices & Partial Payment
    @Test
    @DisplayName("E2E Scenario 3: Tenant views own invoices, performs partial payment, status becomes PARTIALLY_PAID")
    void testTenantPartialPaymentScenario() throws Exception {
        // Step 1: Create an invoice for Tenant 1 (Total: 8000 + 500 + 500 = 9000)
        RentPayment invoice = new RentPayment(tenant1, booking1, pg1, room1,
                "December", 2026, BigDecimal.valueOf(8000), BigDecimal.valueOf(500),
                BigDecimal.valueOf(500), BigDecimal.valueOf(9000), LocalDate.now().plusDays(10));
        invoice = rentPaymentRepository.save(invoice);

        // Step 2: Tenant 1 lists invoices, verifies only their own invoices returned
        MvcResult listRes = mockMvc.perform(get("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + tenant1Token))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode listNode = objectMapper.readTree(listRes.getResponse().getContentAsString());
        assertThat(listNode.isArray()).isTrue();
        for (JsonNode item : listNode) {
            assertThat(item.get("tenantId").asLong()).isEqualTo(tenant1.getId());
        }

        // Step 3: Tenant 1 views single invoice details
        mockMvc.perform(get("/api/v1/rent-payments/" + invoice.getId())
                        .header("Authorization", "Bearer " + tenant1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(invoice.getId()))
                .andExpect(jsonPath("$.totalAmount").value(9000.00))
                .andExpect(jsonPath("$.pendingAmount").value(9000.00));

        // Step 4: Tenant 1 makes partial payment of 3500
        RecordPaymentRequest partialPay = new RecordPaymentRequest(
                BigDecimal.valueOf(3500.00), PaymentMethod.UPI, "UPI/TEST/PARTIAL-99", LocalDate.now()
        );

        mockMvc.perform(post("/api/v1/rent-payments/" + invoice.getId() + "/pay")
                        .header("Authorization", "Bearer " + tenant1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(partialPay)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PARTIALLY_PAID"))
                .andExpect(jsonPath("$.paidAmount").value(3500.00))
                .andExpect(jsonPath("$.pendingAmount").value(5500.00))
                .andExpect(jsonPath("$.paymentMethod").value("UPI"))
                .andExpect(jsonPath("$.transactionRef").value("UPI/TEST/PARTIAL-99"));

        // Verify in database
        RentPayment inDb = rentPaymentRepository.findById(invoice.getId()).orElseThrow();
        assertThat(inDb.getPaymentStatus()).isEqualTo(PaymentStatus.PARTIALLY_PAID);
        assertThat(inDb.getPaidAmount()).isEqualByComparingTo(BigDecimal.valueOf(3500.00));
        assertThat(inDb.getPendingAmount()).isEqualByComparingTo(BigDecimal.valueOf(5500.00));
    }

    // 4. FULL PAYMENT SCENARIO
    @Test
    @DisplayName("E2E Scenario 4: Full payment transitions status to PAID, pendingAmount becomes 0")
    void testFullPaymentScenario() throws Exception {
        // Step 1: Create invoice (Total: 8900)
        RentPayment invoice = new RentPayment(tenant1, booking1, pg1, room1,
                "January", 2027, BigDecimal.valueOf(8000), BigDecimal.valueOf(500),
                BigDecimal.valueOf(400), BigDecimal.valueOf(8900), LocalDate.now().plusDays(10));
        invoice = rentPaymentRepository.save(invoice);

        // Step 2: Pay full remaining amount (8900)
        LocalDate paymentDate = LocalDate.now();
        RecordPaymentRequest fullPay = new RecordPaymentRequest(
                BigDecimal.valueOf(8900.00), PaymentMethod.NET_BANKING, "NETBANK-FULL-101", paymentDate
        );

        mockMvc.perform(post("/api/v1/rent-payments/" + invoice.getId() + "/pay")
                        .header("Authorization", "Bearer " + tenant1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(fullPay)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PAID"))
                .andExpect(jsonPath("$.paidAmount").value(8900.00))
                .andExpect(jsonPath("$.pendingAmount").value(0.00))
                .andExpect(jsonPath("$.paymentMethod").value("NET_BANKING"))
                .andExpect(jsonPath("$.transactionRef").value("NETBANK-FULL-101"))
                .andExpect(jsonPath("$.paidDate").value(paymentDate.toString()));

        // Step 3: Verify backend persistence
        RentPayment persisted = rentPaymentRepository.findById(invoice.getId()).orElseThrow();
        assertThat(persisted.getPaymentStatus()).isEqualTo(PaymentStatus.PAID);
        assertThat(persisted.getPendingAmount()).isEqualByComparingTo(BigDecimal.ZERO);
        assertThat(persisted.getPaidAmount()).isEqualByComparingTo(BigDecimal.valueOf(8900.00));
        assertThat(persisted.getPaymentMethod()).isEqualTo(PaymentMethod.NET_BANKING);
        assertThat(persisted.getTransactionRef()).isEqualTo("NETBANK-FULL-101");
        assertThat(persisted.getPaidDate()).isEqualTo(paymentDate);
    }

    // 5. VALIDATIONS
    @Test
    @DisplayName("E2E Scenario 5: Validations (Overpayment, Duplicates, Access Control)")
    void testValidationsScenario() throws Exception {
        RentPayment invoice = new RentPayment(tenant1, booking1, pg1, room1,
                "February", 2027, BigDecimal.valueOf(8000), BigDecimal.valueOf(500),
                BigDecimal.valueOf(500), BigDecimal.valueOf(9000), LocalDate.now().plusDays(10));
        invoice = rentPaymentRepository.save(invoice);

        // A. Payment > pendingAmount rejected (400)
        RecordPaymentRequest overpay = new RecordPaymentRequest(
                BigDecimal.valueOf(10000.00), PaymentMethod.CARD, "CARD-OVERPAY", LocalDate.now()
        );
        mockMvc.perform(post("/api/v1/rent-payments/" + invoice.getId() + "/pay")
                        .header("Authorization", "Bearer " + tenant1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(overpay)))
                .andExpect(status().isBadRequest());

        // B. Duplicate invoice rejected (400)
        RentPaymentRequest duplicateReq = new RentPaymentRequest(
                tenant1.getId(), booking1.getId(), pg1.getId(), room1.getId(),
                "February", 2027, BigDecimal.valueOf(8000.00),
                BigDecimal.valueOf(500.00), BigDecimal.valueOf(500.00),
                null, LocalDate.now().plusDays(10)
        );
        mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + owner1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(duplicateReq)))
                .andExpect(status().isBadRequest());

        // C. Tenant cannot create invoice (403)
        RentPaymentRequest tenantCreateReq = new RentPaymentRequest(
                tenant1.getId(), booking1.getId(), pg1.getId(), room1.getId(),
                "March", 2027, BigDecimal.valueOf(8000.00),
                BigDecimal.valueOf(500.00), BigDecimal.valueOf(500.00),
                null, LocalDate.now().plusDays(10)
        );
        mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + tenant1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(tenantCreateReq)))
                .andExpect(status().isForbidden());

        // D. Tenant cannot delete invoice (403)
        mockMvc.perform(delete("/api/v1/rent-payments/" + invoice.getId())
                        .header("Authorization", "Bearer " + tenant1Token))
                .andExpect(status().isForbidden());

        // E. Tenant cannot modify invoice status (403)
        PaymentStatusRequest statusReq = new PaymentStatusRequest(PaymentStatus.PAID);
        mockMvc.perform(patch("/api/v1/rent-payments/" + invoice.getId() + "/status")
                        .header("Authorization", "Bearer " + tenant1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(statusReq)))
                .andExpect(status().isForbidden());

        // F. Tenant cannot access another tenant's invoice (403)
        RentPayment invoice2 = new RentPayment(tenant2, booking2, pg2, room2,
                "February", 2027, BigDecimal.valueOf(9500), BigDecimal.valueOf(500),
                BigDecimal.valueOf(500), BigDecimal.valueOf(10500), LocalDate.now().plusDays(10));
        invoice2 = rentPaymentRepository.save(invoice2);

        mockMvc.perform(get("/api/v1/rent-payments/" + invoice2.getId())
                        .header("Authorization", "Bearer " + tenant1Token))
                .andExpect(status().isForbidden());

        // G. Owner cannot access another owner's invoice (403)
        mockMvc.perform(get("/api/v1/rent-payments/" + invoice2.getId())
                        .header("Authorization", "Bearer " + owner1Token))
                .andExpect(status().isForbidden());
    }

    // 6. OVERDUE SCENARIO
    @Test
    @DisplayName("E2E Scenario 6: Invoice with past due date and unpaid amount is reported as OVERDUE")
    void testOverdueScenario() throws Exception {
        // Create an unpaid invoice with a past due date
        LocalDate pastDueDate = LocalDate.now().minusDays(5);
        RentPayment overdueInvoice = new RentPayment(tenant1, booking1, pg1, room1,
                "December", 2024, BigDecimal.valueOf(8000), BigDecimal.valueOf(500),
                BigDecimal.valueOf(500), BigDecimal.valueOf(9000), pastDueDate);
        overdueInvoice = rentPaymentRepository.saveAndFlush(overdueInvoice);

        // Fetch single invoice: should be reported as OVERDUE
        mockMvc.perform(get("/api/v1/rent-payments/" + overdueInvoice.getId())
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("OVERDUE"))
                .andExpect(jsonPath("$.overdue").value(true));

        // Query overdue endpoint
        mockMvc.perform(get("/api/v1/rent-payments/overdue")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].status").value("OVERDUE"))
                .andExpect(jsonPath("$[0].overdue").value(true));
    }
}
