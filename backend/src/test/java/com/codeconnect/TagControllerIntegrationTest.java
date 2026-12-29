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
class TagControllerIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private String adminToken;
    private String devToken;

    @BeforeEach
    void setUp() throws Exception {
        ensureUser("CC-T100", "Tag Admin", "tag-admin@codeconnect.com", "AdminTest@123", UserRole.ADMIN);
        ensureUser("CC-T101", "Tag Dev", "tag-dev@codeconnect.com", "DevTest@123", UserRole.DEVELOPER);
        adminToken = login("tag-admin@codeconnect.com", "AdminTest@123");
        devToken = login("tag-dev@codeconnect.com", "DevTest@123");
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
    void tagApi_adminCrud_nonAdminForbidden_duplicatesAndValidation() throws Exception {
        // Unauthenticated blocked
        mockMvc.perform(get("/api/tags")).andExpect(status().isUnauthorized());

        String name = "spring-tag-" + UUID.randomUUID().toString().substring(0, 6);
        String payload = objectMapper.writeValueAsString(Map.of("name", name, "description", "Spring ecosystem"));

        // Non-admin cannot create
        mockMvc.perform(post("/api/tags")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isForbidden());

        // Blank name rejected with 400
        mockMvc.perform(post("/api/tags")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("name", "   "))))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors.name").exists());

        // Admin creates tag
        MvcResult created = mockMvc.perform(post("/api/tags")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.name").value(name))
            .andExpect(jsonPath("$.slug").value(name))
            .andReturn();
        long tagId = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        // Duplicate name returns 409 Conflict
        mockMvc.perform(post("/api/tags")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isConflict());

        // Authenticated developer can GET tags
        mockMvc.perform(get("/api/tags").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[?(@.id == " + tagId + ")]").isNotEmpty());

        // Non-admin cannot update or delete
        mockMvc.perform(put("/api/tags/" + tagId)
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/tags/" + tagId)
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isForbidden());

        // Admin updates & deletes tag
        String updated = name + "-updated";
        mockMvc.perform(put("/api/tags/" + tagId)
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("name", updated, "description", "Updated"))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.name").value(updated));

        mockMvc.perform(delete("/api/tags/" + tagId)
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isNoContent());

        mockMvc.perform(delete("/api/tags/999999")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isNotFound());
    }
}
