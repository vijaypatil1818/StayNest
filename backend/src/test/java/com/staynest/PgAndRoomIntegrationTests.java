package com.staynest;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.staynest.dto.PgRequest;
import com.staynest.entity.User;
import com.staynest.entity.UserRole;
import com.staynest.repository.PgPropertyRepository;
import com.staynest.repository.RoomRepository;
import com.staynest.repository.UserRepository;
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

import java.util.Collections;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class PgAndRoomIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PgPropertyRepository pgRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ObjectMapper objectMapper;

    private String ownerToken;
    private User owner;

    @BeforeEach
    void setUp() {
        roomRepository.deleteAll();
        pgRepository.deleteAll();
        userRepository.deleteAll();

        owner = userRepository.save(new User("PG Owner", "owner@pgtest.com", passwordEncoder.encode("Password@123"), "9876543210", UserRole.OWNER));
        org.springframework.security.core.userdetails.User userDetails =
                new org.springframework.security.core.userdetails.User(
                        owner.getEmail(),
                        owner.getPassword(),
                        Collections.singletonList(new SimpleGrantedAuthority("ROLE_OWNER"))
                );
        ownerToken = jwtService.generateToken(userDetails);
    }

    @Test
    void testCreateAndGetPg() throws Exception {
        PgRequest req = new PgRequest();
        req.setName("Emerald Heights");
        req.setDescription("Luxury PG");
        req.setAddress("MG Road");
        req.setCity("Pune");
        req.setState("MH");
        req.setPincode("411001");
        req.setGenderType("MALE");

        mockMvc.perform(post("/api/v1/pgs")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Emerald Heights"));

        mockMvc.perform(get("/api/v1/pgs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }
}
