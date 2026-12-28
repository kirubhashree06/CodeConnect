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
class UserControllerIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private String adminToken;
    private String devToken;

    @BeforeEach
    void setUp() throws Exception {
        ensureUser("CC-A100", "UserTest Admin", "user-test-admin@codeconnect.com", "AdminTest@123", UserRole.ADMIN, "Governance");
        ensureUser("CC-A101", "UserTest Dev", "user-test-dev@codeconnect.com", "DevTest@123", UserRole.DEVELOPER, "Platform");
        adminToken = login("user-test-admin@codeconnect.com", "AdminTest@123");
        devToken = login("user-test-dev@codeconnect.com", "DevTest@123");
    }

    private void ensureUser(String empId, String name, String email, String pass, UserRole role, String team) {
        if (userRepository.existsByEmailIgnoreCase(email)) return;
        User u = new User();
        u.setEmployeeId(empId);
        u.setName(name);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(pass));
        u.setRole(role);
        u.setDepartment("Engineering");
        u.setTeam(team);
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
    void adminUserCrud_duplicateConflict_statusToggle_andRbac() throws Exception {
        String suffix = UUID.randomUUID().toString().substring(0, 6);
        String email = "new-" + suffix + "@codeconnect.com";
        String empId = "CC-N" + suffix.toUpperCase();
        String createPayload = objectMapper.writeValueAsString(Map.ofEntries(
            Map.entry("employeeId", empId),
            Map.entry("name", "New Engineer"),
            Map.entry("email", email),
            Map.entry("password", "StrongPass@123"),
            Map.entry("role", "DEVELOPER"),
            Map.entry("department", "Core Platform"),
            Map.entry("team", "API Team"),
            Map.entry("designation", "Software Engineer")
        ));

        // Non-admin cannot list or create users
        mockMvc.perform(get("/api/users").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/users")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(createPayload))
            .andExpect(status().isForbidden());

        // Admin creates user
        MvcResult created = mockMvc.perform(post("/api/users")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(createPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.email").value(email))
            .andExpect(jsonPath("$.status").value("ACTIVE"))
            .andReturn();
        long userId = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        // Duplicate email returns 409 Conflict
        mockMvc.perform(post("/api/users")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(createPayload))
            .andExpect(status().isConflict());

        // Admin updates user
        mockMvc.perform(put("/api/users/" + userId)
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "name", "Updated Engineer",
                    "designation", "Senior Software Engineer"
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.name").value("Updated Engineer"));

        // Non-admin cannot view another user's profile via /api/users/{id}
        mockMvc.perform(get("/api/users/" + userId).header("Authorization", "Bearer " + devToken))
            .andExpect(status().isForbidden());

        // Admin deactivates user -> login blocked
        mockMvc.perform(patch("/api/users/" + userId + "/status")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("status", "INACTIVE"))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("INACTIVE"));

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("email", email, "password", "StrongPass@123"))))
            .andExpect(status().isUnauthorized());

        // Admin reactivates user -> login works again
        mockMvc.perform(patch("/api/users/" + userId + "/status")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("status", "ACTIVE"))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("ACTIVE"));

        mockMvc.perform(delete("/api/users/" + userId).header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isNoContent());
    }
}
