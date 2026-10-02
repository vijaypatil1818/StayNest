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
public class RentPaymentIntegrationTests {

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
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    private String adminToken;
    private String ownerToken;
    private String owner2Token;
    private String tenantToken;
    private String tenant2Token;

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
        // Obtain tokens for seeded accounts
        adminToken = obtainToken("admin@staynest.com", "Admin@123");
        ownerToken = obtainToken("owner@staynest.com", "Owner@123");
        owner2Token = obtainToken("owner2@staynest.com", "Owner2@123");
        tenantToken = obtainToken("tenant@staynest.com", "Tenant@123");

        owner1 = userRepository.findByEmail("owner@staynest.com").orElseThrow();
        owner2 = userRepository.findByEmail("owner2@staynest.com").orElseThrow();
        tenant1 = userRepository.findByEmail("tenant@staynest.com").orElseThrow();

        // Create or update tenant2 with known password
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

        // Setup PG 1 and Room 1 for Owner 1
        List<PgProperty> pgs1 = pgRepository.findByOwnerId(owner1.getId());
        pg1 = pgs1.get(0);
        List<Room> rooms1 = roomRepository.findByPgId(pg1.getId());
        room1 = rooms1.get(0);

        booking1 = new Booking(tenant1, room1, pg1,
                LocalDate.now().minusDays(10), LocalDate.now().minusDays(5),
                BigDecimal.valueOf(8000), BigDecimal.valueOf(16000), BigDecimal.valueOf(24000));
        booking1.setStatus(BookingStatus.APPROVED);
        booking1 = bookingRepository.save(booking1);

        // Setup PG 2 and Room 2 for Owner 2
        List<PgProperty> pgs2 = pgRepository.findByOwnerId(owner2.getId());
        pg2 = pgs2.get(0);
        List<Room> rooms2 = roomRepository.findByPgId(pg2.getId());
        room2 = rooms2.get(0);

        booking2 = new Booking(tenant2, room2, pg2,
                LocalDate.now().minusDays(10), LocalDate.now().minusDays(5),
                BigDecimal.valueOf(9500), BigDecimal.valueOf(19000), BigDecimal.valueOf(28500));
        booking2.setStatus(BookingStatus.APPROVED);
        booking2 = bookingRepository.save(booking2);
    }

    private RentPayment createPersistedInvoice(User tenant, Booking booking, PgProperty pg, Room room,
                                               String month, int year, BigDecimal rent, BigDecimal maint,
                                               BigDecimal elec, LocalDate dueDate) {
        BigDecimal total = rent.add(maint).add(elec);
        RentPayment invoice = new RentPayment(tenant, booking, pg, room, month, year, rent, maint, elec, total, dueDate);
        return rentPaymentRepository.save(invoice);
    }

    // 1. Admin creates invoice
    @Test
    @DisplayName("1. Admin creates invoice successfully (201 Created)")
    void testAdminCreatesInvoice() throws Exception {
        RentPaymentRequest req = new RentPaymentRequest(
                tenant1.getId(), booking1.getId(), pg1.getId(), room1.getId(),
                "September", 2026, BigDecimal.valueOf(8000.00),
                BigDecimal.valueOf(500.00), BigDecimal.valueOf(300.00),
                null, LocalDate.now().plusDays(10)
        );

        mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.totalAmount").value(8800.00))
                .andExpect(jsonPath("$.paidAmount").value(0.00))
                .andExpect(jsonPath("$.pendingAmount").value(8800.00))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.tenantEmail").value("tenant@staynest.com"));
    }

    // 2. Owner creates invoice for own PG
    @Test
    @DisplayName("2. Owner creates invoice for own PG successfully (201 Created)")
    void testOwnerCreatesInvoiceForOwnPg() throws Exception {
        RentPaymentRequest req = new RentPaymentRequest(
                tenant1.getId(), booking1.getId(), pg1.getId(), room1.getId(),
                "October", 2026, BigDecimal.valueOf(8000.00),
                BigDecimal.valueOf(600.00), BigDecimal.valueOf(400.00),
                null, LocalDate.now().plusDays(15)
        );

        mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalAmount").value(9000.00))
                .andExpect(jsonPath("$.pendingAmount").value(9000.00))
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    // 3. Owner cannot create invoice for another owner's PG (403 Forbidden)
    @Test
    @DisplayName("3. Owner cannot create invoice for another owner's PG (403 Forbidden)")
    void testOwnerCannotCreateInvoiceForAnotherOwnersPg() throws Exception {
        RentPaymentRequest req = new RentPaymentRequest(
                tenant2.getId(), booking2.getId(), pg2.getId(), room2.getId(),
                "October", 2026, BigDecimal.valueOf(9500.00),
                BigDecimal.valueOf(500.00), BigDecimal.valueOf(200.00),
                null, LocalDate.now().plusDays(10)
        );

        // owner 1 tries to invoice for owner 2's pg2
        mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isForbidden());
    }

    // 4. Tenant cannot create invoice (403 Forbidden)
    @Test
    @DisplayName("4. Tenant cannot create invoice (403 Forbidden)")
    void testTenantCannotCreateInvoice() throws Exception {
        RentPaymentRequest req = new RentPaymentRequest(
                tenant1.getId(), booking1.getId(), pg1.getId(), room1.getId(),
                "November", 2026, BigDecimal.valueOf(8000.00),
                BigDecimal.valueOf(500.00), BigDecimal.valueOf(300.00),
                null, LocalDate.now().plusDays(10)
        );

        mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isForbidden());
    }

    // 5. Tenant sees only own invoices
    @Test
    @DisplayName("5. Tenant sees only own invoices")
    void testTenantSeesOnlyOwnInvoices() throws Exception {
        RentPayment inv1 = createPersistedInvoice(tenant1, booking1, pg1, room1,
                "December", 2026, BigDecimal.valueOf(8000), BigDecimal.valueOf(500),
                BigDecimal.valueOf(300), LocalDate.now().plusDays(5));

        RentPayment inv2 = createPersistedInvoice(tenant2, booking2, pg2, room2,
                "December", 2026, BigDecimal.valueOf(9500), BigDecimal.valueOf(500),
                BigDecimal.valueOf(300), LocalDate.now().plusDays(5));

        MvcResult result = mockMvc.perform(get("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + tenantToken))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode array = objectMapper.readTree(result.getResponse().getContentAsString());
        assertThat(array.isArray()).isTrue();
        for (JsonNode item : array) {
            assertThat(item.get("tenantId").asLong()).isEqualTo(tenant1.getId());
            assertThat(item.get("id").asLong()).isNotEqualTo(inv2.getId());
        }
    }

    // 6. Tenant cannot see another tenant's invoice (403 Forbidden)
    @Test
    @DisplayName("6. Tenant cannot see another tenant's invoice (403 Forbidden)")
    void testTenantCannotSeeAnotherTenantsInvoice() throws Exception {
        RentPayment inv2 = createPersistedInvoice(tenant2, booking2, pg2, room2,
                "January", 2027, BigDecimal.valueOf(9500), BigDecimal.valueOf(500),
                BigDecimal.valueOf(300), LocalDate.now().plusDays(5));

        // tenant 1 tries to access tenant 2's invoice directly
        mockMvc.perform(get("/api/v1/rent-payments/" + inv2.getId())
                        .header("Authorization", "Bearer " + tenantToken))
                .andExpect(status().isForbidden());
    }

    // 7. Tenant can make partial payment
    @Test
    @DisplayName("7. Tenant can make partial payment (transitions to PARTIALLY_PAID)")
    void testTenantCanMakePartialPayment() throws Exception {
        RentPayment inv = createPersistedInvoice(tenant1, booking1, pg1, room1,
                "February", 2027, BigDecimal.valueOf(8000), BigDecimal.valueOf(1000),
                BigDecimal.valueOf(1000), LocalDate.now().plusDays(10));
        // Total amount = 10000

        RecordPaymentRequest payReq = new RecordPaymentRequest(
                BigDecimal.valueOf(4000.00), PaymentMethod.UPI, "UPI/TEST/123456", LocalDate.now()
        );

        mockMvc.perform(post("/api/v1/rent-payments/" + inv.getId() + "/pay")
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PARTIALLY_PAID"))
                .andExpect(jsonPath("$.paidAmount").value(4000.00))
                .andExpect(jsonPath("$.pendingAmount").value(6000.00))
                .andExpect(jsonPath("$.paymentMethod").value("UPI"))
                .andExpect(jsonPath("$.transactionRef").value("UPI/TEST/123456"));

        RentPayment updated = rentPaymentRepository.findById(inv.getId()).orElseThrow();
        assertThat(updated.getPaymentStatus()).isEqualTo(PaymentStatus.PARTIALLY_PAID);
        assertThat(updated.getPaidAmount()).isEqualByComparingTo(BigDecimal.valueOf(4000.00));
        assertThat(updated.getPendingAmount()).isEqualByComparingTo(BigDecimal.valueOf(6000.00));
    }

    // 8. Tenant can complete payment
    @Test
    @DisplayName("8. Tenant can complete payment (transitions to PAID, pendingAmount = 0)")
    void testTenantCanCompletePayment() throws Exception {
        RentPayment inv = createPersistedInvoice(tenant1, booking1, pg1, room1,
                "March", 2027, BigDecimal.valueOf(8000), BigDecimal.valueOf(500),
                BigDecimal.valueOf(500), LocalDate.now().plusDays(10));
        // Total amount = 9000

        // Pay full amount
        RecordPaymentRequest payReq = new RecordPaymentRequest(
                BigDecimal.valueOf(9000.00), PaymentMethod.NET_BANKING, "NETBANK-REF-999", LocalDate.now()
        );

        mockMvc.perform(post("/api/v1/rent-payments/" + inv.getId() + "/pay")
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PAID"))
                .andExpect(jsonPath("$.paidAmount").value(9000.00))
                .andExpect(jsonPath("$.pendingAmount").value(0.00))
                .andExpect(jsonPath("$.paymentMethod").value("NET_BANKING"));

        RentPayment updated = rentPaymentRepository.findById(inv.getId()).orElseThrow();
        assertThat(updated.getPaymentStatus()).isEqualTo(PaymentStatus.PAID);
        assertThat(updated.getPendingAmount()).isEqualByComparingTo(BigDecimal.ZERO);
    }

    // 9. Payment cannot exceed pending amount (400 Bad Request)
    @Test
    @DisplayName("9. Payment cannot exceed pending amount (400 Bad Request)")
    void testPaymentCannotExceedPendingAmount() throws Exception {
        RentPayment inv = createPersistedInvoice(tenant1, booking1, pg1, room1,
                "April", 2027, BigDecimal.valueOf(8000), BigDecimal.valueOf(500),
                BigDecimal.valueOf(500), LocalDate.now().plusDays(10));
        // Total = 9000

        RecordPaymentRequest payReq = new RecordPaymentRequest(
                BigDecimal.valueOf(15000.00), PaymentMethod.CARD, "CARD-OVERPAY", LocalDate.now()
        );

        mockMvc.perform(post("/api/v1/rent-payments/" + inv.getId() + "/pay")
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payReq)))
                .andExpect(status().isBadRequest());
    }

    // 10. Duplicate invoice is rejected (400 Bad Request)
    @Test
    @DisplayName("10. Duplicate invoice is rejected (400 Bad Request)")
    void testDuplicateInvoiceIsRejected() throws Exception {
        createPersistedInvoice(tenant1, booking1, pg1, room1,
                "May", 2027, BigDecimal.valueOf(8000), BigDecimal.valueOf(500),
                BigDecimal.valueOf(500), LocalDate.now().plusDays(10));

        // Attempt to create second invoice with identical tenant + May + 2027
        RentPaymentRequest duplicateReq = new RentPaymentRequest(
                tenant1.getId(), booking1.getId(), pg1.getId(), room1.getId(),
                "May", 2027, BigDecimal.valueOf(8000.00),
                BigDecimal.valueOf(500.00), BigDecimal.valueOf(500.00),
                null, LocalDate.now().plusDays(10)
        );

        mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(duplicateReq)))
                .andExpect(status().isBadRequest());
    }

    // 11. Owner can manage own PG invoices
    @Test
    @DisplayName("11. Owner can manage own PG invoices (update status / delete)")
    void testOwnerCanManageOwnPgInvoices() throws Exception {
        RentPayment inv = createPersistedInvoice(tenant1, booking1, pg1, room1,
                "June", 2027, BigDecimal.valueOf(8000), BigDecimal.valueOf(500),
                BigDecimal.valueOf(500), LocalDate.now().plusDays(10));

        // Update status to PAID manually
        PaymentStatusRequest updateReq = new PaymentStatusRequest(
                PaymentStatus.PAID, PaymentMethod.CASH, "CASH-REC-101", BigDecimal.valueOf(9000.00), LocalDate.now()
        );

        mockMvc.perform(patch("/api/v1/rent-payments/" + inv.getId() + "/status")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PAID"))
                .andExpect(jsonPath("$.paymentMethod").value("CASH"));

        // Delete invoice
        mockMvc.perform(delete("/api/v1/rent-payments/" + inv.getId())
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isNoContent());

        assertThat(rentPaymentRepository.findById(inv.getId())).isEmpty();
    }

    // 12. Owner cannot manage another owner's invoices (403 Forbidden)
    @Test
    @DisplayName("12. Owner cannot manage another owner's invoices (403 Forbidden)")
    void testOwnerCannotManageAnotherOwnersInvoices() throws Exception {
        RentPayment inv2 = createPersistedInvoice(tenant2, booking2, pg2, room2,
                "July", 2027, BigDecimal.valueOf(9500), BigDecimal.valueOf(500),
                BigDecimal.valueOf(500), LocalDate.now().plusDays(10));

        PaymentStatusRequest updateReq = new PaymentStatusRequest(PaymentStatus.PAID);

        // owner 1 attempts to update owner 2's invoice
        mockMvc.perform(patch("/api/v1/rent-payments/" + inv2.getId() + "/status")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isForbidden());

        // owner 1 attempts to delete owner 2's invoice
        mockMvc.perform(delete("/api/v1/rent-payments/" + inv2.getId())
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isForbidden());
    }

    // 13. Admin can access all invoices
    @Test
    @DisplayName("13. Admin can access all invoices")
    void testAdminCanAccessAllInvoices() throws Exception {
        RentPayment inv1 = createPersistedInvoice(tenant1, booking1, pg1, room1,
                "August", 2027, BigDecimal.valueOf(8000), BigDecimal.valueOf(500),
                BigDecimal.valueOf(500), LocalDate.now().plusDays(10));

        RentPayment inv2 = createPersistedInvoice(tenant2, booking2, pg2, room2,
                "August", 2027, BigDecimal.valueOf(9500), BigDecimal.valueOf(500),
                BigDecimal.valueOf(500), LocalDate.now().plusDays(10));

        // Admin lists all
        mockMvc.perform(get("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());

        // Admin accesses inv1 and inv2
        mockMvc.perform(get("/api/v1/rent-payments/" + inv1.getId())
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(inv1.getId()));

        mockMvc.perform(get("/api/v1/rent-payments/" + inv2.getId())
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(inv2.getId()));

        // Admin can delete any
        mockMvc.perform(delete("/api/v1/rent-payments/" + inv2.getId())
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        assertThat(rentPaymentRepository.findById(inv2.getId())).isEmpty();
    }

    // 14. Unauthorized requests return correct status
    @Test
    @DisplayName("14. Unauthorized requests return 401 Unauthorized without JWT")
    void testUnauthorizedRequestsReturnCorrectStatus() throws Exception {
        // Without Authorization header
        mockMvc.perform(get("/api/v1/rent-payments"))
                .andExpect(status().isUnauthorized());

        RentPaymentRequest req = new RentPaymentRequest();
        mockMvc.perform(post("/api/v1/rent-payments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/v1/rent-payments/1/pay")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isUnauthorized());
    }
}
