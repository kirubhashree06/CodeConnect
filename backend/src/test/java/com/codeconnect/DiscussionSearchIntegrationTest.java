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
class DiscussionSearchIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private String token;

    @BeforeEach
    void setUp() throws Exception {
        if (!userRepository.existsByEmailIgnoreCase("disc-search@codeconnect.com")) {
            User u = new User();
            u.setEmployeeId("CC-DS1");
            u.setName("Search Tester");
            u.setEmail("disc-search@codeconnect.com");
            u.setPasswordHash(passwordEncoder.encode("Search@123"));
            u.setRole(UserRole.DEVELOPER);
            u.setDepartment("Engineering");
            u.setTeam("Architecture");
            u.setDesignation("Developer");
            u.setJoinedDate(LocalDate.of(2024, 1, 1));
            u.setStatus(UserStatus.ACTIVE);
            u.setSkills(Set.of("Java"));
            userRepository.save(u);
        }
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "email", "disc-search@codeconnect.com",
                    "password", "Search@123"
                ))))
            .andExpect(status().isOk())
            .andReturn();
        JsonNode json = objectMapper.readTree(res.getResponse().getContentAsString());
        token = json.get("accessToken").asText();
    }

    @Test
    void discussionSearch_keywordTagChannelPaginationSortingAndDistinct() throws Exception {
        // Create two discussions with unique channel/keyword/tags
        mockMvc.perform(post("/api/discussions")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "title", "AlphaSearchTerm Design",
                    "channel", "SearchChan99",
                    "content", "Discussing multi-tag behavior",
                    "tags", Set.of("searchtag99", "secondtag99")
                ))))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/discussions")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "title", "BetaSearchTerm Review",
                    "channel", "SearchChan99",
                    "content", "Another discussion in same channel",
                    "tags", Set.of("searchtag99")
                ))))
            .andExpect(status().isCreated());

        // Channel filter returns 2 items
        mockMvc.perform(get("/api/discussions?channel=SearchChan99&sortBy=title&sortDir=asc")
                .header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalElements").value(2))
            .andExpect(jsonPath("$.content[0].title").value("AlphaSearchTerm Design"))
            .andExpect(jsonPath("$.content[1].title").value("BetaSearchTerm Review"));

        // Keyword search matches only 1
        mockMvc.perform(get("/api/discussions?channel=SearchChan99&q=AlphaSearchTerm")
                .header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalElements").value(1))
            .andExpect(jsonPath("$.content[0].title").value("AlphaSearchTerm Design"));

        // Tag filter returns 2 distinct items (no duplicates from tag join)
        mockMvc.perform(get("/api/discussions?channel=SearchChan99&tag=searchtag99")
                .header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalElements").value(2))
            .andExpect(jsonPath("$.content.length()").value(2));

        // Pagination size=1 returns 1 item with totalElements=2
        mockMvc.perform(get("/api/discussions?channel=SearchChan99&page=0&size=1")
                .header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content.length()").value(1))
            .andExpect(jsonPath("$.totalElements").value(2));
    }
}
