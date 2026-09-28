package com.staynest;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.staynest.dto.LoginRequest;
import com.staynest.dto.PgRequest;
import com.staynest.dto.RoomRequest;
import com.staynest.entity.PgProperty;
import com.staynest.entity.Room;
import com.staynest.entity.RoomStatus;
import com.staynest.repository.PgPropertyRepository;
import com.staynest.repository.RoomRepository;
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

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class PgAndRoomIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private PgPropertyRepository pgRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private com.staynest.repository.UserRepository userRepository;

    private String adminToken;
    private String owner1Token;
    private String owner2Token;
    private String tenantToken;

    private Long owner1PgId;
    private Long owner2PgId;

    @BeforeEach
    void setUp() throws Exception {
        adminToken = obtainToken("admin@staynest.com", "Admin@123");
        owner1Token = obtainToken("owner@staynest.com", "Owner@123");
        owner2Token = obtainToken("owner2@staynest.com", "Owner2@123");
        tenantToken = obtainToken("tenant@staynest.com", "Tenant@123");

        com.staynest.entity.User owner1 = userRepository.findByEmail("owner@staynest.com").orElse(null);
        com.staynest.entity.User owner2 = userRepository.findByEmail("owner2@staynest.com").orElse(null);

        if (owner1 != null) {
            List<PgProperty> pgs1 = pgRepository.findByOwnerId(owner1.getId());
            if (!pgs1.isEmpty()) {
                owner1PgId = pgs1.get(0).getId();
            }
        }
        if (owner2 != null) {
            List<PgProperty> pgs2 = pgRepository.findByOwnerId(owner2.getId());
            if (!pgs2.isEmpty()) {
                owner2PgId = pgs2.get(0).getId();
            }
        }

        assertNotNull(owner1PgId, "Owner 1 PG should be present");
        assertNotNull(owner2PgId, "Owner 2 PG should be present");
    }

    private String obtainToken(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest(email, password))))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        return root.get("token").asText();
    }

    // ==========================================
    // PG INTEGRATION TESTS (1 - 10)
    // ==========================================

    @Test
    @DisplayName("1. Get all PGs")
    void test1_getAllPgs() throws Exception {
        mockMvc.perform(get("/api/v1/pgs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(2)));
    }

    @Test
    @DisplayName("2. Get PG by ID")
    void test2_getPgById() throws Exception {
        mockMvc.perform(get("/api/v1/pgs/" + owner1PgId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(owner1PgId))
                .andExpect(jsonPath("$.name").isString())
                .andExpect(jsonPath("$.city").value("Pune"));
    }

    @Test
    @DisplayName("3. Create PG as OWNER")
    void test3_createPgAsOwner() throws Exception {
        PgRequest request = new PgRequest(
                "Harmony Haven PG",
                "Peaceful and serene living space for students and executives",
                "Plot 15, Viman Nagar",
                "Pune",
                "Maharashtra",
                "411014",
                "UNISEX",
                List.of("WiFi", "AC", "Security")
        );

        mockMvc.perform(post("/api/v1/pgs")
                        .header("Authorization", "Bearer " + owner1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.name").value("Harmony Haven PG"))
                .andExpect(jsonPath("$.owner.email").value("owner@staynest.com"));
    }

    @Test
    @DisplayName("4. Create PG as ADMIN")
    void test4_createPgAsAdmin() throws Exception {
        PgRequest request = new PgRequest(
                "Central Royal Residence",
                "Centrally located corporate PG managed by admin",
                "MG Road, Camp",
                "Pune",
                "Maharashtra",
                "411001",
                "MALE",
                List.of("WiFi", "Gym", "Food")
        );

        mockMvc.perform(post("/api/v1/pgs")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Central Royal Residence"));
    }

    @Test
    @DisplayName("5. Tenant cannot create PG -> 403 Forbidden")
    void test5_tenantCannotCreatePg() throws Exception {
        PgRequest request = new PgRequest(
                "Tenant Attempted PG",
                "Should be rejected by security filter",
                "FC Road",
                "Pune",
                "Maharashtra",
                "411005",
                "UNISEX",
                List.of("WiFi")
        );

        mockMvc.perform(post("/api/v1/pgs")
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("6. Owner can update own PG")
    void test6_ownerCanUpdateOwnPg() throws Exception {
        PgRequest updateRequest = new PgRequest(
                "Sunrise Residency Updated",
                "Updated description for Sunrise Residency",
                "Plot 42, Mayur Colony, Near MIT",
                "Pune",
                "Maharashtra",
                "411038",
                "MALE",
                List.of("WiFi", "AC", "Housekeeping", "Power Backup")
        );

        mockMvc.perform(put("/api/v1/pgs/" + owner1PgId)
                        .header("Authorization", "Bearer " + owner1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Sunrise Residency Updated"));
    }

    @Test
    @DisplayName("7. Owner cannot update another owner's PG -> 403 Forbidden")
    void test7_ownerCannotUpdateAnotherOwnerPg() throws Exception {
        PgRequest updateRequest = new PgRequest(
                "Hacked Green View",
                "Malicious update attempt",
                "Lane 7",
                "Pune",
                "Maharashtra",
                "411045",
                "FEMALE",
                List.of("WiFi")
        );

        mockMvc.perform(put("/api/v1/pgs/" + owner2PgId)
                        .header("Authorization", "Bearer " + owner1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("8. Owner can delete own PG")
    void test8_ownerCanDeleteOwnPg() throws Exception {
        // Create a temporary PG owned by owner1 to safely delete
        PgRequest tempPg = new PgRequest(
                "Temporary PG To Delete",
                "Will be deleted",
                "Aundh",
                "Pune",
                "Maharashtra",
                "411007",
                "UNISEX",
                List.of("WiFi")
        );

        MvcResult createResult = mockMvc.perform(post("/api/v1/pgs")
                        .header("Authorization", "Bearer " + owner1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(tempPg)))
                .andExpect(status().isCreated())
                .andReturn();

        Long tempId = objectMapper.readTree(createResult.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(delete("/api/v1/pgs/" + tempId)
                        .header("Authorization", "Bearer " + owner1Token))
                .andExpect(status().isNoContent());

        // Verify it no longer exists
        mockMvc.perform(get("/api/v1/pgs/" + tempId))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("9. Owner cannot delete another owner's PG -> 403 Forbidden")
    void test9_ownerCannotDeleteAnotherOwnerPg() throws Exception {
        mockMvc.perform(delete("/api/v1/pgs/" + owner2PgId)
                        .header("Authorization", "Bearer " + owner1Token))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("10. Get nonexistent PG -> 404 Not Found")
    void test10_getNonexistentPgReturns404() throws Exception {
        mockMvc.perform(get("/api/v1/pgs/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    // ==========================================
    // ROOM INTEGRATION TESTS (11 - 20)
    // ==========================================

    @Test
    @DisplayName("11. Get rooms for PG")
    void test11_getRoomsForPg() throws Exception {
        mockMvc.perform(get("/api/v1/pgs/" + owner1PgId + "/rooms"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(1)));
    }

    @Test
    @DisplayName("12. Create room as PG owner")
    void test12_createRoomAsPgOwner() throws Exception {
        String uniqueRoomNumber = "TEST-" + System.currentTimeMillis() % 10000;
        RoomRequest request = new RoomRequest(
                uniqueRoomNumber,
                2,
                2,
                0,
                new BigDecimal("9500.00")
        );
        request.setType("double");

        mockMvc.perform(post("/api/v1/pgs/" + owner1PgId + "/rooms")
                        .header("Authorization", "Bearer " + owner1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.roomNumber").value(uniqueRoomNumber))
                .andExpect(jsonPath("$.status").value("AVAILABLE"))
                .andExpect(jsonPath("$.pgId").value(owner1PgId));
    }

    @Test
    @DisplayName("13. Tenant cannot create room -> 403 Forbidden")
    void test13_tenantCannotCreateRoom() throws Exception {
        RoomRequest request = new RoomRequest(
                "T-999",
                1,
                1,
                0,
                new BigDecimal("8000.00")
        );

        mockMvc.perform(post("/api/v1/pgs/" + owner1PgId + "/rooms")
                        .header("Authorization", "Bearer " + tenantToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("14. Owner cannot create room in another owner's PG -> 403 Forbidden")
    void test14_ownerCannotCreateRoomInAnotherOwnerPg() throws Exception {
        RoomRequest request = new RoomRequest(
                "ILLEGAL-101",
                1,
                2,
                0,
                new BigDecimal("8500.00")
        );

        mockMvc.perform(post("/api/v1/pgs/" + owner2PgId + "/rooms")
                        .header("Authorization", "Bearer " + owner1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("15. Duplicate room number rejected -> 400 Bad Request")
    void test15_duplicateRoomNumberRejected() throws Exception {
        // Attempt to create room "A-203" which already exists in Sunrise Residency
        RoomRequest request = new RoomRequest(
                "A-203",
                2,
                2,
                0,
                new BigDecimal("8000.00")
        );

        mockMvc.perform(post("/api/v1/pgs/" + owner1PgId + "/rooms")
                        .header("Authorization", "Bearer " + owner1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    @DisplayName("16. Invalid capacity rejected -> 400 Bad Request")
    void test16_invalidCapacityRejected() throws Exception {
        RoomRequest request = new RoomRequest(
                "INV-CAP-1",
                1,
                0, // Capacity must be > 0
                0,
                new BigDecimal("8000.00")
        );

        mockMvc.perform(post("/api/v1/pgs/" + owner1PgId + "/rooms")
                        .header("Authorization", "Bearer " + owner1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    @DisplayName("17. occupiedBeds > capacity rejected -> 400 Bad Request")
    void test17_occupiedBedsGreaterThanCapacityRejected() throws Exception {
        RoomRequest request = new RoomRequest(
                "OVER-CAP-1",
                1,
                2, // capacity = 2
                3, // occupied = 3 -> invalid!
                new BigDecimal("8000.00")
        );

        mockMvc.perform(post("/api/v1/pgs/" + owner1PgId + "/rooms")
                        .header("Authorization", "Bearer " + owner1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    @DisplayName("18. Nonexistent PG rejected -> 404 Not Found")
    void test18_nonexistentPgRejected() throws Exception {
        RoomRequest request = new RoomRequest(
                "NON-EXIST-1",
                1,
                2,
                0,
                new BigDecimal("8000.00")
        );

        mockMvc.perform(post("/api/v1/pgs/999999/rooms")
                        .header("Authorization", "Bearer " + owner1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    @DisplayName("19. Update room")
    void test19_updateRoom() throws Exception {
        // Find existing room in owner1's PG
        List<Room> rooms = roomRepository.findByPgId(owner1PgId);
        Room existing = rooms.get(0);

        RoomRequest updateRequest = new RoomRequest(
                existing.getRoomNumber(),
                existing.getFloor(),
                existing.getCapacity(),
                1, // set occupied beds to 1
                new BigDecimal("8900.00")
        );
        updateRequest.setType("double");

        mockMvc.perform(put("/api/v1/rooms/" + existing.getId())
                        .header("Authorization", "Bearer " + owner1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rent").value(8900.0))
                .andExpect(jsonPath("$.occupiedBeds").value(1));
    }

    @Test
    @DisplayName("20. Delete room")
    void test20_deleteRoom() throws Exception {
        // Create a room to delete
        String uniqueRoomNumber = "DEL-" + System.currentTimeMillis() % 10000;
        RoomRequest request = new RoomRequest(
                uniqueRoomNumber,
                1,
                1,
                0,
                new BigDecimal("7500.00")
        );

        MvcResult createResult = mockMvc.perform(post("/api/v1/pgs/" + owner1PgId + "/rooms")
                        .header("Authorization", "Bearer " + owner1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn();

        Long createdRoomId = objectMapper.readTree(createResult.getResponse().getContentAsString()).get("id").asLong();

        // Delete room
        mockMvc.perform(delete("/api/v1/rooms/" + createdRoomId)
                        .header("Authorization", "Bearer " + owner1Token))
                .andExpect(status().isNoContent());

        // Verify it no longer exists
        mockMvc.perform(get("/api/v1/rooms/" + createdRoomId))
                .andExpect(status().isNotFound());
    }
}
