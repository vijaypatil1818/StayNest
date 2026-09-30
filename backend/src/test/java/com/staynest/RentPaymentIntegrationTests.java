package com.staynest;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.staynest.dto.RentPaymentRequest;
import com.staynest.entity.*;
import com.staynest.repository.*;
import com.staynest.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collections;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class RentPaymentIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PgPropertyRepository pgRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private RentPaymentRepository rentPaymentRepository;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ObjectMapper objectMapper;

    private User admin;
    private User owner;
    private User otherOwner;
    private User tenant;
    private User otherTenant;

    private String adminToken;
    private String ownerToken;
    private String otherOwnerToken;
    private String tenantToken;
    private String otherTenantToken;

    private PgProperty pg;
    private Room room;
    private Booking booking;

    @BeforeEach
    void setUp() {
        rentPaymentRepository.deleteAll();
        bookingRepository.deleteAll();
        roomRepository.deleteAll();
        pgRepository.deleteAll();
        userRepository.deleteAll();

        admin = userRepository.save(new User("Admin User", "admin@rentinteg.com", passwordEncoder.encode("Pass@123"), "9823011223", UserRole.ADMIN));
        owner = userRepository.save(new User("PG Owner", "owner@rentinteg.com", passwordEncoder.encode("Pass@123"), "9822144556", UserRole.OWNER));
        otherOwner = userRepository.save(new User("Other Owner", "otherowner@rentinteg.com", passwordEncoder.encode("Pass@123"), "9822144557", UserRole.OWNER));
        tenant = userRepository.save(new User("Tenant User", "tenant@rentinteg.com", passwordEncoder.encode("Pass@123"), "9123456789", UserRole.TENANT));
        otherTenant = userRepository.save(new User("Other Tenant", "othertenant@rentinteg.com", passwordEncoder.encode("Pass@123"), "9123456780", UserRole.TENANT));

        adminToken = generateToken(admin, "ROLE_ADMIN");
        ownerToken = generateToken(owner, "ROLE_OWNER");
        otherOwnerToken = generateToken(otherOwner, "ROLE_OWNER");
        tenantToken = generateToken(tenant, "ROLE_TENANT");
        otherTenantToken = generateToken(otherTenant, "ROLE_TENANT");

        pg = new PgProperty();
        pg.setOwner(owner);
        pg.setName("Sunshine Residency");
        pg.setAddress("Kothrud");
        pg.setCity("Pune");
        pg.setState("MH");
        pg.setPincode("411038");
        pg.setGenderType("MALE");
        pg = pgRepository.save(pg);

        room = new Room();
        room.setPg(pg);
        room.setRoomNumber("A-203");
        room.setFloor(2);
        room.setCapacity(2);
        room.setRent(new BigDecimal("8000.00"));
        room.setStatus(RoomStatus.AVAILABLE);
        room = roomRepository.save(room);

        booking = new Booking();
        booking.setTenant(tenant);
        booking.setPg(pg);
        booking.setRoom(room);
        booking.setMonthlyRent(new BigDecimal("8000.00"));
        booking.setSecurityDeposit(new BigDecimal("15000.00"));
        booking.setTotalAmount(new BigDecimal("23000.00"));
        booking.setStatus(BookingStatus.APPROVED);
        booking = bookingRepository.save(booking);
    }

    private String generateToken(User user, String role) {
        return jwtService.generateToken(
                new org.springframework.security.core.userdetails.User(
                        user.getEmail(),
                        user.getPassword(),
                        Collections.singletonList(new SimpleGrantedAuthority(role))
                )
        );
    }

    @Test
    void testOwnerCanCreateRentInvoice() throws Exception {
        RentPaymentRequest req = new RentPaymentRequest();
        req.setTenantId(tenant.getId());
        req.setPgId(pg.getId());
        req.setRoomId(room.getId());
        req.setBookingId(booking.getId());
        req.setBillingMonth(5);
        req.setBillingYear(2025);
        req.setRentAmount(new BigDecimal("8000.00"));
        req.setMaintenanceAmount(new BigDecimal("500.00"));
        req.setElectricityAmount(new BigDecimal("300.00"));
        req.setDueDate(LocalDate.now().plusDays(10));

        mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalAmount").value(8800.00))
                .andExpect(jsonPath("$.pendingAmount").value(8800.00))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.invoiceNumber").isNotEmpty());
    }

    @Test
    void testTenantCannotCreateRentInvoice() throws Exception {
        RentPaymentRequest req = new RentPaymentRequest();
        req.setTenantId(tenant.getId());
        req.setPgId(pg.getId());
        req.setRoomId(room.getId());
        req.setBillingMonth(5);
        req.setBillingYear(2025);

        mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isForbidden());
    }

    @Test
    void testPreventDuplicateInvoiceSameMonthAndYear() throws Exception {
        RentPaymentRequest req = new RentPaymentRequest();
        req.setTenantId(tenant.getId());
        req.setPgId(pg.getId());
        req.setRoomId(room.getId());
        req.setBillingMonth(6);
        req.setBillingYear(2025);
        req.setRentAmount(new BigDecimal("8000.00"));

        mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated());

        // Second attempt with same month/year
        mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void testOwnerCannotCreateInvoiceForOtherOwnersPg() throws Exception {
        RentPaymentRequest req = new RentPaymentRequest();
        req.setTenantId(tenant.getId());
        req.setPgId(pg.getId());
        req.setRoomId(room.getId());
        req.setBillingMonth(7);
        req.setBillingYear(2025);
        req.setRentAmount(new BigDecimal("8000.00"));

        mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + otherOwnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isForbidden());
    }

    @Test
    void testTenantCanOnlySeeTheirOwnInvoices() throws Exception {
        // Create invoice for tenant
        RentPaymentRequest req1 = new RentPaymentRequest();
        req1.setTenantId(tenant.getId());
        req1.setPgId(pg.getId());
        req1.setRoomId(room.getId());
        req1.setBillingMonth(1);
        req1.setBillingYear(2025);
        req1.setRentAmount(new BigDecimal("8000.00"));

        mockMvc.perform(post("/api/v1/rent-payments")
                .header("Authorization", "Bearer " + ownerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req1)));

        // Create invoice for other tenant
        RentPaymentRequest req2 = new RentPaymentRequest();
        req2.setTenantId(otherTenant.getId());
        req2.setPgId(pg.getId());
        req2.setRoomId(room.getId());
        req2.setBillingMonth(1);
        req2.setBillingYear(2025);
        req2.setRentAmount(new BigDecimal("8000.00"));

        mockMvc.perform(post("/api/v1/rent-payments")
                .header("Authorization", "Bearer " + ownerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req2)));

        // Tenant should only see 1 payment
        mockMvc.perform(get("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + tenantToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].tenantId").value(tenant.getId()));

        // Owner should see both payments
        mockMvc.perform(get("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
    }

    @Test
    void testTenantCanPayRentInvoiceViaPatch() throws Exception {
        RentPaymentRequest createReq = new RentPaymentRequest();
        createReq.setTenantId(tenant.getId());
        createReq.setPgId(pg.getId());
        createReq.setRoomId(room.getId());
        createReq.setBillingMonth(8);
        createReq.setBillingYear(2025);
        createReq.setRentAmount(new BigDecimal("8000.00"));
        createReq.setMaintenanceAmount(new BigDecimal("500.00"));
        createReq.setElectricityAmount(BigDecimal.ZERO);

        String createRes = mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andReturn().getResponse().getContentAsString();

        Long paymentId = objectMapper.readTree(createRes).get("id").asLong();

        // Partial payment of 4000
        RentPaymentRequest payReq = new RentPaymentRequest();
        payReq.setAmount(new BigDecimal("4000.00"));
        payReq.setPaymentMethod(PaymentMethod.UPI);
        payReq.setTransactionReference("UPI/REF12345");

        mockMvc.perform(patch("/api/v1/rent-payments/" + paymentId)
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paidAmount").value(4000.00))
                .andExpect(jsonPath("$.pendingAmount").value(4500.00))
                .andExpect(jsonPath("$.status").value("PARTIALLY_PAID"));

        // Remaining payment of 4500
        payReq.setAmount(new BigDecimal("4500.00"));
        mockMvc.perform(patch("/api/v1/rent-payments/" + paymentId)
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paidAmount").value(8500.00))
                .andExpect(jsonPath("$.pendingAmount").value(0.00))
                .andExpect(jsonPath("$.status").value("PAID"));
    }

    @Test
    void testOwnerCanDeleteInvoice() throws Exception {
        RentPaymentRequest createReq = new RentPaymentRequest();
        createReq.setTenantId(tenant.getId());
        createReq.setPgId(pg.getId());
        createReq.setRoomId(room.getId());
        createReq.setBillingMonth(9);
        createReq.setBillingYear(2025);
        createReq.setRentAmount(new BigDecimal("8000.00"));

        String createRes = mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andReturn().getResponse().getContentAsString();

        Long paymentId = objectMapper.readTree(createRes).get("id").asLong();

        mockMvc.perform(delete("/api/v1/rent-payments/" + paymentId)
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/rent-payments/" + paymentId)
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isNotFound());
    }

    @Test
    void testRelationshipValidationMismatchedRoomAndPg() throws Exception {
        // Create another PG for another owner
        PgProperty otherPg = new PgProperty();
        otherPg.setOwner(otherOwner);
        otherPg.setName("Emerald Greens");
        otherPg.setAddress("Aundh");
        otherPg.setCity("Pune");
        otherPg.setState("MH");
        otherPg.setPincode("411007");
        otherPg.setGenderType("FEMALE");
        otherPg = pgRepository.save(otherPg);

        RentPaymentRequest req = new RentPaymentRequest();
        req.setTenantId(tenant.getId());
        req.setPgId(otherPg.getId()); // other PG
        req.setRoomId(room.getId()); // room belongs to first PG
        req.setBillingMonth(10);
        req.setBillingYear(2025);
        req.setRentAmount(new BigDecimal("8000.00"));

        mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void testGetPaymentByIdTenantForbiddenForOtherTenant() throws Exception {
        RentPaymentRequest req = new RentPaymentRequest();
        req.setTenantId(tenant.getId());
        req.setPgId(pg.getId());
        req.setRoomId(room.getId());
        req.setBillingMonth(11);
        req.setBillingYear(2025);
        req.setRentAmount(new BigDecimal("8000.00"));

        String createRes = mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andReturn().getResponse().getContentAsString();

        Long paymentId = objectMapper.readTree(createRes).get("id").asLong();

        // Other tenant tries to view
        mockMvc.perform(get("/api/v1/rent-payments/" + paymentId)
                        .header("Authorization", "Bearer " + otherTenantToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void testTenantCannotDeleteInvoice() throws Exception {
        RentPaymentRequest req = new RentPaymentRequest();
        req.setTenantId(tenant.getId());
        req.setPgId(pg.getId());
        req.setRoomId(room.getId());
        req.setBillingMonth(12);
        req.setBillingYear(2025);
        req.setRentAmount(new BigDecimal("8000.00"));

        String createRes = mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andReturn().getResponse().getContentAsString();

        Long paymentId = objectMapper.readTree(createRes).get("id").asLong();

        mockMvc.perform(delete("/api/v1/rent-payments/" + paymentId)
                        .header("Authorization", "Bearer " + tenantToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void testGetPaymentNotFoundReturns404() throws Exception {
        mockMvc.perform(get("/api/v1/rent-payments/999999")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNotFound());
    }

    @Test
    void testAdminHasFullAccess() throws Exception {
        RentPaymentRequest req = new RentPaymentRequest();
        req.setTenantId(tenant.getId());
        req.setPgId(pg.getId());
        req.setRoomId(room.getId());
        req.setBillingMonth(2);
        req.setBillingYear(2025);
        req.setRentAmount(new BigDecimal("8000.00"));

        String createRes = mockMvc.perform(post("/api/v1/rent-payments")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Long paymentId = objectMapper.readTree(createRes).get("id").asLong();

        mockMvc.perform(get("/api/v1/rent-payments/" + paymentId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/v1/rent-payments/" + paymentId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());
    }
}
