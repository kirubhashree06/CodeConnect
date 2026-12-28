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
class ProfileControllerIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private String userToken;

    @BeforeEach
    void setUp() throws Exception {
        if (!userRepository.existsByEmailIgnoreCase("profile-test@codeconnect.com")) {
            User u = new User();
            u.setEmployeeId("CC-D100");
            u.setName("Profile Tester");
            u.setEmail("profile-test@codeconnect.com");
            u.setPasswordHash(passwordEncoder.encode("Profile@123"));
            u.setRole(UserRole.DEVELOPER);
            u.setDepartment("Engineering");
            u.setTeam("DX");
            u.setDesignation("Engineer");
            u.setJoinedDate(LocalDate.of(2024, 1, 1));
            u.setStatus(UserStatus.ACTIVE);
            u.setSkills(Set.of("Java"));
            userRepository.save(u);
        }
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "email", "profile-test@codeconnect.com",
                    "password", "Profile@123"
                ))))
            .andExpect(status().isOk())
            .andReturn();
        JsonNode json = objectMapper.readTree(res.getResponse().getContentAsString());
        userToken = json.get("accessToken").asText();
    }

    @Test
    void profile_getUpdateAndNotificationPreferences() throws Exception {
        mockMvc.perform(get("/api/profile").header("Authorization", "Bearer " + userToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("profile-test@codeconnect.com"));

        mockMvc.perform(put("/api/profile")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "name", "Profile Updated",
                    "bio", "Backend specialist",
                    "location", "Chennai, IN",
                    "skills", Set.of("Java", "Spring Boot")
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.name").value("Profile Updated"))
            .andExpect(jsonPath("$.location").value("Chennai, IN"));

        mockMvc.perform(patch("/api/profile/notification-preferences")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "answers", true,
                    "comments", false,
                    "likes", false,
                    "bookmarks", true,
                    "teamUpdates", true,
                    "announcements", true
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.notificationPrefs.comments").value(false))
            .andExpect(jsonPath("$.notificationPrefs.bookmarks").value(true));
    }
}
