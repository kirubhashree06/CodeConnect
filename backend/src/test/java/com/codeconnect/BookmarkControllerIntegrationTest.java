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
class BookmarkControllerIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private String ownerToken;
    private String otherToken;

    @BeforeEach
    void setUp() throws Exception {
        ensureUser("CC-BM1", "Bookmark Owner", "bm-owner@codeconnect.com", "OwnerTest@123");
        ensureUser("CC-BM2", "Bookmark Other", "bm-other@codeconnect.com", "OtherTest@123");
        ownerToken = login("bm-owner@codeconnect.com", "OwnerTest@123");
        otherToken = login("bm-other@codeconnect.com", "OtherTest@123");
    }

    private void ensureUser(String empId, String name, String email, String pass) {
        if (userRepository.existsByEmailIgnoreCase(email)) return;
        User u = new User();
        u.setEmployeeId(empId);
        u.setName(name);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(pass));
        u.setRole(UserRole.DEVELOPER);
        u.setDepartment("Engineering");
        u.setTeam("Platform");
        u.setDesignation("Developer");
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
    void discussionBookmarks_persistenceDuplicateNotFoundAndOwnership() throws Exception {
        // Non-existent discussion returns 404
        mockMvc.perform(post("/api/bookmarks")
                .header("Authorization", "Bearer " + ownerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("targetType", "DISCUSSION", "targetId", 999999))))
            .andExpect(status().isNotFound());

        // Create discussion
        MvcResult dRes = mockMvc.perform(post("/api/discussions")
                .header("Authorization", "Bearer " + ownerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "title", "Bookmarkable Discussion",
                    "channel", "Architecture",
                    "content", "Content worth bookmarking"
                ))))
            .andExpect(status().isCreated())
            .andReturn();
        long discussionId = objectMapper.readTree(dRes.getResponse().getContentAsString()).get("id").asLong();

        String bookmarkPayload = objectMapper.writeValueAsString(Map.of(
            "targetType", "DISCUSSION",
            "targetId", discussionId
        ));

        // Create discussion bookmark
        MvcResult bRes = mockMvc.perform(post("/api/bookmarks")
                .header("Authorization", "Bearer " + ownerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(bookmarkPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.targetType").value("DISCUSSION"))
            .andExpect(jsonPath("$.targetId").value(discussionId))
            .andReturn();
        long bookmarkId = objectMapper.readTree(bRes.getResponse().getContentAsString()).get("id").asLong();

        // Duplicate bookmark returns 409 Conflict
        mockMvc.perform(post("/api/bookmarks")
                .header("Authorization", "Bearer " + ownerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(bookmarkPayload))
            .andExpect(status().isConflict());

        // Persisted in owner's bookmark list, absent from other user's list
        mockMvc.perform(get("/api/bookmarks").header("Authorization", "Bearer " + ownerToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[?(@.id == " + bookmarkId + ")]").isNotEmpty());
        mockMvc.perform(get("/api/bookmarks").header("Authorization", "Bearer " + otherToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[?(@.id == " + bookmarkId + ")]").isEmpty());

        // Other user cannot delete owner's bookmark
        mockMvc.perform(delete("/api/bookmarks/" + bookmarkId)
                .header("Authorization", "Bearer " + otherToken))
            .andExpect(status().isForbidden());

        // Owner deletes bookmark
        mockMvc.perform(delete("/api/bookmarks/" + bookmarkId)
                .header("Authorization", "Bearer " + ownerToken))
            .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/bookmarks").header("Authorization", "Bearer " + ownerToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[?(@.id == " + bookmarkId + ")]").isEmpty());
    }
}
