package com.staynest;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.staynest.dto.LoginRequest;
import com.staynest.dto.RegisterRequest;
import com.staynest.entity.User;
import com.staynest.entity.UserRole;
import com.staynest.repository.UserRepository;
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

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class AuthIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setUp() {
        // DataInitializer already seeds demo users if not present
    }

    @Test
    @DisplayName("1. Registration success")
    void testRegistrationSuccess() throws Exception {
        String uniqueEmail = "newtenant_" + System.currentTimeMillis() + "@staynest.com";
        RegisterRequest request = new RegisterRequest(
                "Pooja Sharma",
                uniqueEmail,
                "SecurePass@123",
                "+91 99887 76655",
                UserRole.TENANT
        );

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isString())
                .andExpect(jsonPath("$.user.name").value("Pooja Sharma"))
                .andExpect(jsonPath("$.user.email").value(uniqueEmail))
                .andExpect(jsonPath("$.user.role").value("TENANT"))
                .andExpect(jsonPath("$.user.password").doesNotExist());
    }

    @Test
    @DisplayName("2. Duplicate email registration -> 409 Conflict")
    void testDuplicateEmailRegistration() throws Exception {
        RegisterRequest request = new RegisterRequest(
                "Duplicate Tenant",
                "tenant@staynest.com", // already seeded by DataInitializer
                "Password@123",
                "+91 91234 56789",
                UserRole.TENANT
        );

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    @DisplayName("3. Password is stored hashed in database")
    void testPasswordIsStoredHashed() {
        User tenant = userRepository.findByEmail("tenant@staynest.com").orElse(null);
        assertNotNull(tenant, "Demo tenant should exist");
        assertNotEquals("Tenant@123", tenant.getPassword(), "Stored password must not be plaintext");
        assertTrue(passwordEncoder.matches("Tenant@123", tenant.getPassword()), "BCrypt should match raw password");
        assertTrue(tenant.getPassword().startsWith("$2a$") || tenant.getPassword().startsWith("$2b$"), "Password must be BCrypt format");
    }

    @Test
    @DisplayName("4. Successful login")
    void testSuccessfulLogin() throws Exception {
        LoginRequest loginRequest = new LoginRequest("tenant@staynest.com", "Tenant@123");

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isString())
                .andExpect(jsonPath("$.user.email").value("tenant@staynest.com"))
                .andExpect(jsonPath("$.user.role").value("TENANT"))
                .andExpect(jsonPath("$.user.password").doesNotExist());
    }

    @Test
    @DisplayName("5. Invalid password -> 401 Unauthorized")
    void testInvalidPassword() throws Exception {
        LoginRequest loginRequest = new LoginRequest("tenant@staynest.com", "WrongPassword@999");

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    @DisplayName("6. Unknown email -> 401 Unauthorized")
    void testUnknownEmail() throws Exception {
        LoginRequest loginRequest = new LoginRequest("nonexistent@staynest.com", "Password@123");

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("7. GET /auth/me with valid JWT")
    void testGetAuthMeWithValidJwt() throws Exception {
        // 1. Login to obtain token
        LoginRequest loginRequest = new LoginRequest("owner@staynest.com", "Owner@123");
        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode rootNode = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = rootNode.get("token").asText();

        // 2. Access /api/v1/auth/me with Bearer token
        mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("owner@staynest.com"))
                .andExpect(jsonPath("$.name").value("Rajesh Sharma"))
                .andExpect(jsonPath("$.role").value("OWNER"))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    @DisplayName("8. GET /auth/me without JWT -> 401 Unauthorized")
    void testGetAuthMeWithoutJwt() throws Exception {
        mockMvc.perform(get("/api/v1/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    @DisplayName("9. GET /auth/test with valid JWT")
    void testGetAuthTestWithValidJwt() throws Exception {
        LoginRequest loginRequest = new LoginRequest("admin@staynest.com", "Admin@123");
        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        String token = objectMapper.readTree(loginResult.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(get("/api/v1/auth/test")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Authenticated successfully"));
    }

    @Test
    @DisplayName("10. GET /auth/test without JWT -> 401 Unauthorized")
    void testGetAuthTestWithoutJwt() throws Exception {
        mockMvc.perform(get("/api/v1/auth/test"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    @DisplayName("11. Role information is correctly returned")
    void testRoleInformationIsCorrectlyReturned() throws Exception {
        for (UserRole role : UserRole.values()) {
            String email = role.name().toLowerCase() + "@staynest.com";
            String password = role.name().substring(0, 1).toUpperCase() + role.name().substring(1).toLowerCase() + "@123";

            MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(new LoginRequest(email, password))))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.user.role").value(role.name()))
                    .andReturn();

            String token = objectMapper.readTree(result.getResponse().getContentAsString()).get("token").asText();

            mockMvc.perform(get("/api/v1/auth/me")
                            .header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.role").value(role.name()));
        }
    }
}
