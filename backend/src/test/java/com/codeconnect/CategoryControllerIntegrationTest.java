package com.codeconnect;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.codeconnect.entity.User;
import com.codeconnect.enums.UserRole;
import com.codeconnect.enums.UserStatus;
import com.codeconnect.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CategoryControllerIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private String adminToken;
    private String devToken;

    @BeforeEach
    void setUp() throws Exception {
        ensureUser("CC-B100", "CatTest Admin", "cat-test-admin@codeconnect.com", "AdminTest@123", UserRole.ADMIN);
        ensureUser("CC-B101", "CatTest Dev", "cat-test-dev@codeconnect.com", "DevTest@123", UserRole.DEVELOPER);
        adminToken = login("cat-test-admin@codeconnect.com", "AdminTest@123");
        devToken = login("cat-test-dev@codeconnect.com", "DevTest@123");
    }

    private void ensureUser(String empId, String name, String email, String pass, UserRole role) {
        if (userRepository.existsByEmailIgnoreCase(email)) return;
        User u = new User();
        u.setEmployeeId(empId);
        u.setName(name);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(pass));
        u.setRole(role);
        u.setDepartment("Engineering");
        u.setTeam("Taxonomy");
        u.setDesignation(role.name());
        u.setJoinedDate(LocalDate.of(2024, 1, 1));
        u.setStatus(UserStatus.ACTIVE);
        u.setSkills(Set.of("Java"));
        userRepository.save(u);
    }

    private String login(String email, String password) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("email", email, "password", password))))
            .andExpect(status().isOk())
            .andReturn();
        JsonNode json = objectMapper.readTree(res.getResponse().getContentAsString());
        return json.get("accessToken").asText();
    }

    @Test
    void categoryCrud_adminAllowed_nonAdminForbidden_andValidation() throws Exception {
        String name = "Observability-" + UUID.randomUUID().toString().substring(0, 6);
        String payload = objectMapper.writeValueAsString(Map.of(
            "name", name,
            "description", "Logs, metrics and traces",
            "type", "SNIPPET",
            "colorHex", "#3B82F6"
        ));

        // Non-admin cannot create category
        mockMvc.perform(post("/api/categories")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isForbidden());

        // Blank name rejected with 400
        mockMvc.perform(post("/api/categories")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("name", "   "))))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors.name").exists());

        // Admin creates category
        MvcResult created = mockMvc.perform(post("/api/categories")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.name").value(name))
            .andReturn();
        long catId = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        // Duplicate name returns 409 Conflict
        mockMvc.perform(post("/api/categories")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isConflict());

        // Developer can list categories
        mockMvc.perform(get("/api/categories").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[?(@.id == " + catId + ")]").isNotEmpty());

        // Non-admin cannot update or delete
        mockMvc.perform(put("/api/categories/" + catId)
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/categories/" + catId)
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isForbidden());

        // Admin updates & deletes category
        String updatedName = name + "-Updated";
        mockMvc.perform(put("/api/categories/" + catId)
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "name", updatedName,
                    "description", "Updated description",
                    "colorHex", "#8B5CF6"
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.name").value(updatedName));

        mockMvc.perform(delete("/api/categories/" + catId)
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isNoContent());

        // Deleting non-existent category returns 404
        mockMvc.perform(delete("/api/categories/999999")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isNotFound());
    }
}
