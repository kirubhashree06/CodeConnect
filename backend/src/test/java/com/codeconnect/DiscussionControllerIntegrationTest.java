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
class DiscussionControllerIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private String adminToken;
    private String ownerToken;
    private String otherToken;

    @BeforeEach
    void setUp() throws Exception {
        ensureUser("CC-C100", "Disc Admin", "disc-admin@codeconnect.com", "AdminTest@123", UserRole.ADMIN);
        ensureUser("CC-C101", "Disc Owner", "disc-owner@codeconnect.com", "OwnerTest@123", UserRole.DEVELOPER);
        ensureUser("CC-C102", "Disc Other", "disc-other@codeconnect.com", "OtherTest@123", UserRole.DEVELOPER);
        adminToken = login("disc-admin@codeconnect.com", "AdminTest@123");
        ownerToken = login("disc-owner@codeconnect.com", "OwnerTest@123");
        otherToken = login("disc-other@codeconnect.com", "OtherTest@123");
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
        u.setTeam("Architecture");
        u.setDesignation(role.name());
        u.setJoinedDate(LocalDate.of(2024, 1, 1));
        u.setStatus(UserStatus.ACTIVE);
        u.setSkills(Set.of("Architecture"));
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
    void discussionCrud_replies_andOwnershipEnforcement() throws Exception {
        String createPayload = objectMapper.writeValueAsString(Map.of(
            "title", "RFC 9457 Error Format",
            "channel", "Architecture",
            "content", "Should all APIs adopt RFC 9457?",
            "tags", Set.of("api-design", "standards")
        ));

        // Create discussion
        MvcResult created = mockMvc.perform(post("/api/discussions")
                .header("Authorization", "Bearer " + ownerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(createPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.channel").value("Architecture"))
            .andReturn();
        long discId = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        // Filter by channel
        mockMvc.perform(get("/api/discussions?channel=Architecture")
                .header("Authorization", "Bearer " + otherToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content[?(@.id == " + discId + ")]").isNotEmpty());

        // Another user cannot update or delete
        mockMvc.perform(put("/api/discussions/" + discId)
                .header("Authorization", "Bearer " + otherToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(createPayload))
            .andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/discussions/" + discId)
                .header("Authorization", "Bearer " + otherToken))
            .andExpect(status().isForbidden());

        // Another user CAN post a reply
        mockMvc.perform(post("/api/discussions/" + discId + "/replies")
                .header("Authorization", "Bearer " + otherToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("content", "Strong +1 for RFC 9457!"))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.content").value("Strong +1 for RFC 9457!"));

        mockMvc.perform(get("/api/discussions/" + discId + "/replies")
                .header("Authorization", "Bearer " + ownerToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1));

        // Owner updates discussion
        mockMvc.perform(put("/api/discussions/" + discId)
                .header("Authorization", "Bearer " + ownerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "title", "RFC 9457 Error Format (Updated)",
                    "channel", "Architecture",
                    "content", "Updated proposal body"
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.title").value("RFC 9457 Error Format (Updated)"));

        // Admin deletes discussion
        mockMvc.perform(delete("/api/discussions/" + discId)
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isNoContent());

        // Fetching deleted discussion returns 404
        mockMvc.perform(get("/api/discussions/" + discId)
                .header("Authorization", "Bearer " + ownerToken))
            .andExpect(status().isNotFound());
    }
}
