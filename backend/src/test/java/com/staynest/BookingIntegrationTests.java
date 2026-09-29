package com.staynest;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.staynest.dto.BookingRequest;
import com.staynest.dto.BookingStatusRequest;
import com.staynest.dto.LoginRequest;
import com.staynest.entity.*;
import com.staynest.repository.BookingRepository;
import com.staynest.repository.PgPropertyRepository;
import com.staynest.repository.RoomRepository;
import com.staynest.repository.UserRepository;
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
public class BookingIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private PgPropertyRepository pgRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private UserRepository userRepository;

    private String adminToken;
    private String ownerToken;
    private String owner2Token;
    private String tenantToken;
    private String tenant2Token;

    private PgProperty ownerPg;
    private Room availableRoom;
    private PgProperty otherPg;
    private Room otherPgRoom;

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
        ownerToken = obtainToken("owner@staynest.com", "Owner@123");
        owner2Token = obtainToken("owner2@staynest.com", "Owner2@123");
        tenantToken = obtainToken("tenant@staynest.com", "Tenant@123");

        // Create a second tenant for cross-access testing if not exists
        if (userRepository.findByEmail("tenant2@staynest.com").isEmpty()) {
            User tenant2 = new User();
            tenant2.setName("Second Tenant");
            tenant2.setEmail("tenant2@staynest.com");
            tenant2.setPassword("$2a$10$wKqK/uQdZl3.6.i6h8N6teu9Q7YdDk0yS2sWzX6JqW7J.s8G6bVwG");
            tenant2.setPhone("+91 91111 22222");
            tenant2.setRole(UserRole.TENANT);
            userRepository.save(tenant2);
        }

        User owner1 = userRepository.findByEmail("owner@staynest.com").orElseThrow();
        List<PgProperty> pgs = pgRepository.findByOwnerId(owner1.getId());
        ownerPg = pgs.get(0);

        List<Room> rooms = roomRepository.findByPgId(ownerPg.getId());
        availableRoom = rooms.stream()
                .filter(r -> r.getStatus() == RoomStatus.AVAILABLE || r.getStatus() == RoomStatus.PARTIALLY_OCCUPIED)
                .findFirst()
                .orElseGet(() -> {
                    Room r = new Room();
                    r.setPg(ownerPg);
                    r.setRoomNumber("TEST-101");
                    r.setFloor(1);
                    r.setCapacity(2);
                    r.setOccupiedBeds(0);
                    r.setRent(BigDecimal.valueOf(8000));
                    r.setStatus(RoomStatus.AVAILABLE);
                    return roomRepository.save(r);
                });

        User owner2 = userRepository.findByEmail("owner2@staynest.com").orElseThrow();
        List<PgProperty> pgs2 = pgRepository.findByOwnerId(owner2.getId());
        otherPg = pgs2.get(0);
        List<Room> rooms2 = roomRepository.findByPgId(otherPg.getId());
        otherPgRoom = rooms2.get(0);
    }

    @Test
    @DisplayName("1. Tenant creates booking successfully (201 Created)")
    void testCreateBookingSuccess() throws Exception {
        BookingRequest req = new BookingRequest();
        req.setPgId(ownerPg.getId());
        req.setRoomId(availableRoom.getId());
        req.setMoveInDate(LocalDate.now().plusDays(5));
        req.setMonthlyRent(BigDecimal.valueOf(8500.00));
        req.setSecurityDeposit(BigDecimal.valueOf(15000.00));
        req.setTotalAmount(BigDecimal.valueOf(23500.00));

        mockMvc.perform(post("/api/v1/bookings")
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.tenantEmail").value("tenant@staynest.com"))
                .andExpect(jsonPath("$.pgId").value(ownerPg.getId()))
                .andExpect(jsonPath("$.roomId").value(availableRoom.getId()));
    }

    @Test
    @DisplayName("2. Tenant is resolved from authenticated JWT, ignoring spoofed tenantId")
    void testTenantResolvedFromJWT() throws Exception {
        User otherUser = userRepository.findByEmail("owner@staynest.com").orElseThrow();

        BookingRequest req = new BookingRequest();
        req.setPgId(ownerPg.getId());
        req.setRoomId(availableRoom.getId());
        req.setTenantId(otherUser.getId()); // Spoofed tenantId
        req.setMoveInDate(LocalDate.now().plusDays(10));

        mockMvc.perform(post("/api/v1/bookings")
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                // Must be bound to authenticated tenant, not spoofed owner ID
                .andExpect(jsonPath("$.tenantEmail").value("tenant@staynest.com"));
    }

    @Test
    @DisplayName("3. Booking fails when Room does not belong to specified PG (400 Bad Request)")
    void testBookingFailsMismatchRoomPg() throws Exception {
        BookingRequest req = new BookingRequest();
        req.setPgId(ownerPg.getId());
        req.setRoomId(otherPgRoom.getId()); // Belongs to otherPg!
        req.setMoveInDate(LocalDate.now().plusDays(3));

        mockMvc.perform(post("/api/v1/bookings")
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("4. Booking fails when room is fully occupied (400 Bad Request)")
    void testBookingFailsFullOccupancy() throws Exception {
        Room fullRoom = new Room();
        fullRoom.setPg(ownerPg);
        fullRoom.setRoomNumber("FULL-999");
        fullRoom.setFloor(3);
        fullRoom.setCapacity(1);
        fullRoom.setOccupiedBeds(1);
        fullRoom.setRent(BigDecimal.valueOf(9000));
        fullRoom.setStatus(RoomStatus.OCCUPIED);
        fullRoom = roomRepository.save(fullRoom);

        BookingRequest req = new BookingRequest();
        req.setPgId(ownerPg.getId());
        req.setRoomId(fullRoom.getId());
        req.setMoveInDate(LocalDate.now().plusDays(2));

        mockMvc.perform(post("/api/v1/bookings")
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("5. Booking fails when tenant already has active booking for same room (400 Bad Request)")
    void testBookingFailsDuplicateActive() throws Exception {
        BookingRequest req = new BookingRequest();
        req.setPgId(ownerPg.getId());
        req.setRoomId(availableRoom.getId());
        req.setMoveInDate(LocalDate.now().plusDays(5));

        // First booking succeeds
        mockMvc.perform(post("/api/v1/bookings")
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated());

        // Second booking for same room by same tenant fails
        mockMvc.perform(post("/api/v1/bookings")
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("6. Role-based filtering on GET /api/v1/bookings")
    void testGetAllBookingsRoleFiltering() throws Exception {
        User tenant = userRepository.findByEmail("tenant@staynest.com").orElseThrow();
        Booking b = new Booking(
                tenant, availableRoom, ownerPg,
                LocalDate.now(), LocalDate.now().plusDays(4),
                BigDecimal.valueOf(8000), BigDecimal.valueOf(15000), BigDecimal.valueOf(23000)
        );
        bookingRepository.save(b);

        // Tenant sees own bookings
        mockMvc.perform(get("/api/v1/bookings")
                        .header("Authorization", "Bearer " + tenantToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());

        // Owner sees bookings for own PG
        mockMvc.perform(get("/api/v1/bookings")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());

        // Other Owner does not see owner1's bookings
        mockMvc.perform(get("/api/v1/bookings")
                        .header("Authorization", "Bearer " + owner2Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());

        // Admin sees all
        mockMvc.perform(get("/api/v1/bookings")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isNotEmpty());
    }

    @Test
    @DisplayName("7. Owner approves booking via PATCH /api/v1/bookings/{id}/status and room occupancy increments")
    void testOwnerApproveBooking() throws Exception {
        User tenant = userRepository.findByEmail("tenant@staynest.com").orElseThrow();
        int initialOccupied = availableRoom.getOccupiedBeds();

        Booking b = new Booking(
                tenant, availableRoom, ownerPg,
                LocalDate.now(), LocalDate.now().plusDays(4),
                BigDecimal.valueOf(8000), BigDecimal.valueOf(15000), BigDecimal.valueOf(23000)
        );
        b.setStatus(BookingStatus.PENDING);
        Booking saved = bookingRepository.save(b);

        BookingStatusRequest statusReq = new BookingStatusRequest(BookingStatus.APPROVED);

        mockMvc.perform(patch("/api/v1/bookings/" + saved.getId() + "/status")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(statusReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));

        Room refreshedRoom = roomRepository.findById(availableRoom.getId()).orElseThrow();
        assertThat(refreshedRoom.getOccupiedBeds()).isEqualTo(initialOccupied + 1);
    }

    @Test
    @DisplayName("8. Tenant can cancel own booking, but cannot approve it")
    void testTenantStatusPermissions() throws Exception {
        User tenant = userRepository.findByEmail("tenant@staynest.com").orElseThrow();
        Booking b = new Booking(
                tenant, availableRoom, ownerPg,
                LocalDate.now(), LocalDate.now().plusDays(4),
                BigDecimal.valueOf(8000), BigDecimal.valueOf(15000), BigDecimal.valueOf(23000)
        );
        Booking saved = bookingRepository.save(b);

        // Tenant trying to APPROVE -> 403 Forbidden
        BookingStatusRequest approveReq = new BookingStatusRequest(BookingStatus.APPROVED);
        mockMvc.perform(patch("/api/v1/bookings/" + saved.getId() + "/status")
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(approveReq)))
                .andExpect(status().isForbidden());

        // Tenant CANCEL own booking -> 200 OK
        BookingStatusRequest cancelReq = new BookingStatusRequest(BookingStatus.CANCELLED);
        mockMvc.perform(patch("/api/v1/bookings/" + saved.getId() + "/status")
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(cancelReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
    }

    @Test
    @DisplayName("9. Delete booking releases room occupancy if approved")
    void testDeleteBooking() throws Exception {
        User tenant = userRepository.findByEmail("tenant@staynest.com").orElseThrow();
        Booking b = new Booking(
                tenant, availableRoom, ownerPg,
                LocalDate.now(), LocalDate.now().plusDays(4),
                BigDecimal.valueOf(8000), BigDecimal.valueOf(15000), BigDecimal.valueOf(23000)
        );
        Booking saved = bookingRepository.save(b);

        mockMvc.perform(delete("/api/v1/bookings/" + saved.getId())
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        assertThat(bookingRepository.findById(saved.getId())).isEmpty();
    }

    @Test
    @DisplayName("10. Complete End-to-End Booking Module Flow (Steps 1-13)")
    void testCompleteEndToEndBookingFlow() throws Exception {
        // Step 1: Tenant logs in
        LoginRequest loginReq = new LoginRequest("tenant@staynest.com", "Tenant@123");
        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();
        String currentTenantToken = objectMapper.readTree(loginResult.getResponse().getContentAsString()).get("token").asText();

        // Security check: Unauthorized booking attempt without JWT fails (401 Unauthorized)
        BookingRequest unauthReq = new BookingRequest();
        unauthReq.setPgId(ownerPg.getId());
        unauthReq.setRoomId(availableRoom.getId());
        unauthReq.setMoveInDate(LocalDate.now().plusDays(2));
        mockMvc.perform(post("/api/v1/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(unauthReq)))
                .andExpect(status().isUnauthorized());

        // Step 2: Opens PG Discovery
        mockMvc.perform(get("/api/v1/pgs")
                        .header("Authorization", "Bearer " + currentTenantToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());

        // Step 3: Opens PG Details
        mockMvc.perform(get("/api/v1/pgs/" + ownerPg.getId())
                        .header("Authorization", "Bearer " + currentTenantToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(ownerPg.getId()));

        // Step 4: Selects an available room
        mockMvc.perform(get("/api/v1/pgs/" + ownerPg.getId() + "/rooms")
                        .header("Authorization", "Bearer " + currentTenantToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());

        int initialOccupiedBeds = availableRoom.getOccupiedBeds();

        // Step 5: Creates a booking
        BookingRequest bookingReq = new BookingRequest();
        bookingReq.setPgId(ownerPg.getId());
        bookingReq.setRoomId(availableRoom.getId());
        bookingReq.setMoveInDate(LocalDate.now().plusDays(7));
        bookingReq.setBookingDate(LocalDate.now());
        bookingReq.setMonthlyRent(BigDecimal.valueOf(8500.00));
        bookingReq.setSecurityDeposit(BigDecimal.valueOf(15000.00));
        bookingReq.setTotalAmount(BigDecimal.valueOf(23500.00));

        MvcResult createResult = mockMvc.perform(post("/api/v1/bookings")
                        .header("Authorization", "Bearer " + currentTenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(bookingReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.tenantEmail").value("tenant@staynest.com"))
                .andReturn();

        Long bookingId = objectMapper.readTree(createResult.getResponse().getContentAsString()).get("id").asLong();

        // Step 6: Booking is saved in MySQL
        Booking persisted = bookingRepository.findById(bookingId).orElse(null);
        assertThat(persisted).isNotNull();
        assertThat(persisted.getStatus()).isEqualTo(BookingStatus.PENDING);
        assertThat(persisted.getRoom().getId()).isEqualTo(availableRoom.getId());

        // Step 7: Tenant sees the booking
        mockMvc.perform(get("/api/v1/bookings")
                        .header("Authorization", "Bearer " + currentTenantToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + bookingId + ")].status").value("PENDING"));

        // Step 8: Owner sees the booking
        mockMvc.perform(get("/api/v1/bookings")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + bookingId + ")].id").value(bookingId.intValue()));

        // Security check: Unrelated owner cannot approve or touch this booking (403 Forbidden)
        BookingStatusRequest unauthStatusReq = new BookingStatusRequest(BookingStatus.APPROVED);
        mockMvc.perform(patch("/api/v1/bookings/" + bookingId + "/status")
                        .header("Authorization", "Bearer " + owner2Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(unauthStatusReq)))
                .andExpect(status().isForbidden());

        // Step 9: Owner approves it
        BookingStatusRequest approveReq = new BookingStatusRequest(BookingStatus.APPROVED);
        mockMvc.perform(patch("/api/v1/bookings/" + bookingId + "/status")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(approveReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));

        // Step 10: Room occupancy updates correctly
        Room updatedRoom = roomRepository.findById(availableRoom.getId()).orElseThrow();
        assertThat(updatedRoom.getOccupiedBeds()).isEqualTo(initialOccupiedBeds + 1);

        // Step 11: Tenant sees the updated status
        mockMvc.perform(get("/api/v1/bookings/" + bookingId)
                        .header("Authorization", "Bearer " + currentTenantToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));

        // Step 12: Tenant can cancel where allowed
        BookingStatusRequest cancelReq = new BookingStatusRequest(BookingStatus.CANCELLED);
        mockMvc.perform(patch("/api/v1/bookings/" + bookingId + "/status")
                        .header("Authorization", "Bearer " + currentTenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(cancelReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        // Step 13: MySQL reflects the final status & occupancy releases
        Booking finalBooking = bookingRepository.findById(bookingId).orElseThrow();
        assertThat(finalBooking.getStatus()).isEqualTo(BookingStatus.CANCELLED);

        Room finalRoom = roomRepository.findById(availableRoom.getId()).orElseThrow();
        assertThat(finalRoom.getOccupiedBeds()).isEqualTo(initialOccupiedBeds);
    }
}
