package com.staynest;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.staynest.dto.BookingRequest;
import com.staynest.dto.BookingStatusRequest;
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
public class BookingIntegrationTests {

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
    private JwtService jwtService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ObjectMapper objectMapper;

    private String tenantToken;
    private String ownerToken;
    private User tenant;
    private User owner;
    private PgProperty pg;
    private Room room;

    @BeforeEach
    void setUp() {
        bookingRepository.deleteAll();
        roomRepository.deleteAll();
        pgRepository.deleteAll();
        userRepository.deleteAll();

        owner = userRepository.save(new User("Booking Owner", "owner@bkginteg.com", passwordEncoder.encode("Pass@123"), "9876543210", UserRole.OWNER));
        tenant = userRepository.save(new User("Booking Tenant", "tenant@bkginteg.com", passwordEncoder.encode("Pass@123"), "9123456780", UserRole.TENANT));

        ownerToken = jwtService.generateToken(
                new org.springframework.security.core.userdetails.User(
                        owner.getEmail(), owner.getPassword(), Collections.singletonList(new SimpleGrantedAuthority("ROLE_OWNER"))
                )
        );

        tenantToken = jwtService.generateToken(
                new org.springframework.security.core.userdetails.User(
                        tenant.getEmail(), tenant.getPassword(), Collections.singletonList(new SimpleGrantedAuthority("ROLE_TENANT"))
                )
        );

        pg = new PgProperty();
        pg.setOwner(owner);
        pg.setName("Sunshine PG");
        pg.setAddress("Street 2");
        pg.setCity("Pune");
        pg.setState("MH");
        pg.setPincode("411002");
        pg.setGenderType("MALE");
        pg = pgRepository.save(pg);

        room = new Room();
        room.setPg(pg);
        room.setRoomNumber("201");
        room.setFloor(2);
        room.setCapacity(2);
        room.setRent(new BigDecimal("8500.00"));
        room.setStatus(RoomStatus.AVAILABLE);
        room = roomRepository.save(room);
    }

    @Test
    void testCreateBookingAndApprove() throws Exception {
        BookingRequest req = new BookingRequest();
        req.setPgId(pg.getId());
        req.setRoomId(room.getId());
        req.setMoveInDate(LocalDate.now().plusDays(5));
        req.setMonthlyRent(new BigDecimal("8500.00"));
        req.setSecurityDeposit(new BigDecimal("15000.00"));

        String response = mockMvc.perform(post("/api/v1/bookings")
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn().getResponse().getContentAsString();

        Long bookingId = objectMapper.readTree(response).get("id").asLong();

        BookingStatusRequest statusReq = new BookingStatusRequest(BookingStatus.APPROVED, "Approved by owner");
        mockMvc.perform(patch("/api/v1/bookings/" + bookingId + "/status")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(statusReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));
    }
}
