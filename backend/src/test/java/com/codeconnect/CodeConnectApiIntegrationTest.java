package com.codeconnect;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.codeconnect.entity.Category;
import com.codeconnect.entity.User;
import com.codeconnect.enums.CategoryType;
import com.codeconnect.enums.UserRole;
import com.codeconnect.enums.UserStatus;
import com.codeconnect.repository.CategoryRepository;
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
class CodeConnectApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private ObjectMapper objectMapper;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private CategoryRepository categoryRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;

    private String adminToken;
    private String leaderToken;
    private String devToken;
    private String otherDevToken;

    @BeforeEach
    void setUp() throws Exception {
        ensureUser("CC-1002", "Kirubhashree S", "admin@codeconnect.com", "AdminTest@123", UserRole.ADMIN, "Platform Governance");
        ensureUser("CC-1008", "Saajid V", "leader@codeconnect.com", "LeaderTest@123", UserRole.TEAM_LEADER, "Frontend Architecture");
        ensureUser("CC-1042", "Kavitha S", "developer@codeconnect.com", "DevTest@123", UserRole.DEVELOPER, "Frontend Architecture");
        ensureUser("CC-1099", "Other Dev", "other@codeconnect.com", "OtherTest@123", UserRole.DEVELOPER, "Payments");

        if (!categoryRepository.existsByNameIgnoreCase("Backend")) {
            Category c = new Category();
            c.setName("Backend");
            c.setSlug("backend");
            c.setDescription("Backend snippets");
            c.setType(CategoryType.SNIPPET);
            c.setColorHex("#3B82F6");
            categoryRepository.save(c);
        }

        adminToken = loginAndGetToken("admin@codeconnect.com", "AdminTest@123");
        leaderToken = loginAndGetToken("leader@codeconnect.com", "LeaderTest@123");
        devToken = loginAndGetToken("developer@codeconnect.com", "DevTest@123");
        otherDevToken = loginAndGetToken("other@codeconnect.com", "OtherTest@123");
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
        u.setSkills(Set.of("Java", "Spring Boot"));
        userRepository.save(u);
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("email", email, "password", password))))
            .andExpect(status().isOk())
            .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("accessToken").asText();
    }

    @Test
    void unauthenticatedAccess_returns401() throws Exception {
        mockMvc.perform(get("/api/snippets"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void rbac_enforcedServerSide() throws Exception {
        // Developer cannot access Admin or Leader endpoints
        mockMvc.perform(get("/api/admin/dashboard").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/leader/dashboard").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isForbidden());

        // Team Leader cannot access Admin endpoints
        mockMvc.perform(get("/api/admin/dashboard").header("Authorization", "Bearer " + leaderToken))
            .andExpect(status().isForbidden());

        // Team Leader CAN access Leader dashboard (team-scoped)
        mockMvc.perform(get("/api/leader/dashboard").header("Authorization", "Bearer " + leaderToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.team").value("Frontend Architecture"));

        // Admin CAN access Admin dashboard and analytics
        mockMvc.perform(get("/api/admin/dashboard").header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.totalUsers").isNumber());
        mockMvc.perform(get("/api/admin/analytics").header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk());
    }

    @Test
    void snippetLifecycle_ownershipAndComments() throws Exception {
        String createPayload = objectMapper.writeValueAsString(Map.of(
            "title", "Spring Retry Helper",
            "language", "Java",
            "category", "Backend",
            "description", "Safe exponential retry",
            "code", "public class Retry {}",
            "tags", Set.of("java", "retry"),
            "status", "PUBLISHED"
        ));

        MvcResult created = mockMvc.perform(post("/api/snippets")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(createPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.title").value("Spring Retry Helper"))
            .andReturn();
        long snippetId = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        // Other developer cannot update or delete
        mockMvc.perform(put("/api/snippets/" + snippetId)
                .header("Authorization", "Bearer " + otherDevToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(createPayload))
            .andExpect(status().isForbidden());

        // Comment on snippet
        mockMvc.perform(post("/api/snippets/" + snippetId + "/comments")
                .header("Authorization", "Bearer " + leaderToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("content", "Great snippet!"))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.content").value("Great snippet!"));

        // Owner can delete
        mockMvc.perform(delete("/api/snippets/" + snippetId)
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isNoContent());
    }

    @Test
    void questionAnswerAcceptAndBookmarkFlow() throws Exception {
        MvcResult qRes = mockMvc.perform(post("/api/questions")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "title", "How to configure HikariCP pool size?",
                    "description", "Seeing timeouts under burst traffic.",
                    "technology", "Java",
                    "tags", Set.of("java", "hikaricp")
                ))))
            .andExpect(status().isCreated())
            .andReturn();
        long questionId = objectMapper.readTree(qRes.getResponse().getContentAsString()).get("id").asLong();

        // Leader posts answer
        MvcResult aRes = mockMvc.perform(post("/api/questions/" + questionId + "/answers")
                .header("Authorization", "Bearer " + leaderToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "content", "Avoid remote calls inside @Transactional blocks."
                ))))
            .andExpect(status().isCreated())
            .andReturn();
        long answerId = objectMapper.readTree(aRes.getResponse().getContentAsString()).get("id").asLong();

        // Question author accepts answer
        mockMvc.perform(patch("/api/questions/" + questionId + "/answers/" + answerId + "/accept")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.isAccepted").value(true));

        // Bookmark the question
        MvcResult bRes = mockMvc.perform(post("/api/bookmarks")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "targetType", "QUESTION",
                    "targetId", questionId
                ))))
            .andExpect(status().isCreated())
            .andReturn();
        long bookmarkId = objectMapper.readTree(bRes.getResponse().getContentAsString()).get("id").asLong();

        // Remove bookmark
        mockMvc.perform(delete("/api/bookmarks/" + bookmarkId)
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isNoContent());

        // Report question & Admin resolves it
        MvcResult rRes = mockMvc.perform(post("/api/reports")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "contentType", "QUESTION",
                    "contentId", questionId,
                    "contentTitle", "How to configure HikariCP pool size?",
                    "reason", "Needs clarification on replica count"
                ))))
            .andExpect(status().isCreated())
            .andReturn();
        long reportId = objectMapper.readTree(rRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(patch("/api/admin/reports/" + reportId)
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "status", "RESOLVED",
                    "notes", "Reviewed and confirmed safe."
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("RESOLVED"));
    }

    @Test
    void draftSnippetVisibility_restrictedToOwnerAndAdmin() throws Exception {
        String draftPayload = objectMapper.writeValueAsString(Map.of(
            "title", "Private Draft Utility",
            "language", "Java",
            "category", "Backend",
            "description", "Work in progress draft",
            "code", "public class DraftOnly {}",
            "tags", Set.of("draft-visibility-test"),
            "status", "DRAFT"
        ));

        MvcResult created = mockMvc.perform(post("/api/snippets")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(draftPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("DRAFT"))
            .andReturn();
        long draftId = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        // Owner sees own draft when filtering by DRAFT
        mockMvc.perform(get("/api/snippets?status=DRAFT&tag=draft-visibility-test")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content[?(@.id == " + draftId + ")]").isNotEmpty());

        // Another developer cannot list someone else's draft
        mockMvc.perform(get("/api/snippets?status=DRAFT&tag=draft-visibility-test")
                .header("Authorization", "Bearer " + otherDevToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content[?(@.id == " + draftId + ")]").isEmpty());

        // Team leader cannot list someone else's draft
        mockMvc.perform(get("/api/snippets?status=DRAFT&tag=draft-visibility-test")
                .header("Authorization", "Bearer " + leaderToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content[?(@.id == " + draftId + ")]").isEmpty());

        // Direct GET of another user's draft is forbidden
        mockMvc.perform(get("/api/snippets/" + draftId)
                .header("Authorization", "Bearer " + otherDevToken))
            .andExpect(status().isForbidden());

        // Admin can still view drafts for moderation/management
        mockMvc.perform(get("/api/snippets?status=DRAFT&tag=draft-visibility-test")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content[?(@.id == " + draftId + ")]").isNotEmpty());

        // Cleanup
        mockMvc.perform(delete("/api/snippets/" + draftId)
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isNoContent());
    }

    @Test
    void paginationAndSortValidation_rejectsInvalidParametersWith400() throws Exception {
        // Negative page
        mockMvc.perform(get("/api/snippets?page=-1").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.status").value(400));

        // Zero, negative, and oversized page sizes
        mockMvc.perform(get("/api/snippets?size=0").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/snippets?size=-5").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/questions?size=101").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isBadRequest());

        // Invalid sort field & invalid sort direction
        mockMvc.perform(get("/api/snippets?sortBy=nonExistentField").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/questions?sortBy=passwordHash").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/questions?sortDir=sideways").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isBadRequest());

        // Valid sort fields succeed
        mockMvc.perform(get("/api/snippets?page=0&size=10&sortBy=views&sortDir=desc")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk());
        mockMvc.perform(get("/api/questions?page=0&size=10&sortBy=likes&sortDir=asc")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk());

        // Malformed JSON request body returns 400
        mockMvc.perform(post("/api/snippets")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{ invalid json"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.message").value("Malformed JSON request body."));

        // Bean validation error returns 400 with fieldErrors
        mockMvc.perform(post("/api/snippets")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors").exists());
    }

    @Test
    void notifications_unreadCountFilterPreferencesAndIsolation() throws Exception {
        // Clear existing notifications for developer
        mockMvc.perform(delete("/api/notifications").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isNoContent());

        // Ensure answer notifications are enabled
        mockMvc.perform(patch("/api/profile/notification-preferences")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "answers", true, "comments", true, "likes", true,
                    "bookmarks", false, "teamUpdates", true, "announcements", true
                ))))
            .andExpect(status().isOk());

        // Create a question as developer
        MvcResult qRes = mockMvc.perform(post("/api/questions")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "title", "Notification test question",
                    "description", "Testing notification preferences and unread count.",
                    "technology", "Java",
                    "tags", Set.of("notif-test")
                ))))
            .andExpect(status().isCreated())
            .andReturn();
        long questionId = objectMapper.readTree(qRes.getResponse().getContentAsString()).get("id").asLong();

        // Leader posts an answer -> should create 1 unread notification for developer
        mockMvc.perform(post("/api/questions/" + questionId + "/answers")
                .header("Authorization", "Bearer " + leaderToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("content", "First answer"))))
            .andExpect(status().isCreated());

        mockMvc.perform(get("/api/notifications/unread-count").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.unreadCount").value(1));

        MvcResult listRes = mockMvc.perform(get("/api/notifications?unreadOnly=true")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1))
            .andReturn();
        long notifId = objectMapper.readTree(listRes.getResponse().getContentAsString()).get(0).get("id").asLong();

        // Another developer cannot mark developer's notification as read
        mockMvc.perform(patch("/api/notifications/" + notifId + "/read")
                .header("Authorization", "Bearer " + otherDevToken))
            .andExpect(status().isForbidden());

        // Mark as read -> unread count becomes 0, unreadOnly=true returns empty
        mockMvc.perform(patch("/api/notifications/" + notifId + "/read")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.read").value(true));

        mockMvc.perform(get("/api/notifications/unread-count").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.unreadCount").value(0));

        mockMvc.perform(get("/api/notifications?unreadOnly=true").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(0));

        // Disable answer notifications -> second answer does NOT create notification
        mockMvc.perform(patch("/api/profile/notification-preferences")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "answers", false, "comments", true, "likes", true,
                    "bookmarks", false, "teamUpdates", true, "announcements", true
                ))))
            .andExpect(status().isOk());

        mockMvc.perform(post("/api/questions/" + questionId + "/answers")
                .header("Authorization", "Bearer " + leaderToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("content", "Second answer while muted"))))
            .andExpect(status().isCreated());

        mockMvc.perform(get("/api/notifications/unread-count").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.unreadCount").value(0));

        // Re-enable default answers preference
        mockMvc.perform(patch("/api/profile/notification-preferences")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "answers", true, "comments", true, "likes", true,
                    "bookmarks", false, "teamUpdates", true, "announcements", true
                ))))
            .andExpect(status().isOk());
    }

    @Test
    void questionTagAndErrorMessageFilter_andDeleteLastAnswerRevertsStatus() throws Exception {
        MvcResult qRes = mockMvc.perform(post("/api/questions")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "title", "Filter test question",
                    "description", "Testing tag and error search.",
                    "technology", "Java",
                    "errorMessage", "SQLTransientConnectionException: UniqueTimeoutToken99",
                    "tags", Set.of("unique-tag-filter-99")
                ))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("OPEN"))
            .andReturn();
        long questionId = objectMapper.readTree(qRes.getResponse().getContentAsString()).get("id").asLong();

        // Filter by tag
        mockMvc.perform(get("/api/questions?tag=unique-tag-filter-99")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content[?(@.id == " + questionId + ")]").isNotEmpty());

        // Search by errorMessage keyword
        mockMvc.perform(get("/api/questions?q=UniqueTimeoutToken99")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content[?(@.id == " + questionId + ")]").isNotEmpty());

        // Non-matching tag returns empty
        mockMvc.perform(get("/api/questions?tag=does-not-exist-tag")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content").isEmpty());

        // Add answer -> status becomes ANSWERED
        MvcResult aRes = mockMvc.perform(post("/api/questions/" + questionId + "/answers")
                .header("Authorization", "Bearer " + leaderToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("content", "Temporary answer"))))
            .andExpect(status().isCreated())
            .andReturn();
        long answerId = objectMapper.readTree(aRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(get("/api/questions/" + questionId)
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("ANSWERED"));

        // Delete the only answer -> status reverts to OPEN
        mockMvc.perform(delete("/api/answers/" + answerId)
                .header("Authorization", "Bearer " + leaderToken))
            .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/questions/" + questionId)
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("OPEN"));

        // Cleanup
        mockMvc.perform(delete("/api/questions/" + questionId)
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isNoContent());
    }

    @Test
    void answerComments_createValidateFetchAndEnforceOwnership() throws Exception {
        MvcResult qRes = mockMvc.perform(post("/api/questions")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "title", "Answer comment test question",
                    "description", "Testing comments on answers.",
                    "technology", "Java",
                    "tags", Set.of("answer-comment-test")
                ))))
            .andExpect(status().isCreated())
            .andReturn();
        long questionId = objectMapper.readTree(qRes.getResponse().getContentAsString()).get("id").asLong();

        MvcResult aRes = mockMvc.perform(post("/api/questions/" + questionId + "/answers")
                .header("Authorization", "Bearer " + leaderToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("content", "Here is the solution."))))
            .andExpect(status().isCreated())
            .andReturn();
        long answerId = objectMapper.readTree(aRes.getResponse().getContentAsString()).get("id").asLong();

        // Blank comment rejected with 400
        mockMvc.perform(post("/api/answers/" + answerId + "/comments")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("content", "   "))))
            .andExpect(status().isBadRequest());

        // Non-existent answer returns 404
        mockMvc.perform(post("/api/answers/999999/comments")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("content", "Valid comment"))))
            .andExpect(status().isNotFound());

        // Valid answer comment created
        MvcResult cRes = mockMvc.perform(post("/api/answers/" + answerId + "/comments")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("content", "Thanks, this fixed it!"))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.targetType").value("ANSWER"))
            .andExpect(jsonPath("$.targetId").value(answerId))
            .andExpect(jsonPath("$.content").value("Thanks, this fixed it!"))
            .andReturn();
        long commentId = objectMapper.readTree(cRes.getResponse().getContentAsString()).get("id").asLong();

        // Comment appears inside GET /api/questions/{id}/answers
        mockMvc.perform(get("/api/questions/" + questionId + "/answers")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].comments[?(@.id == " + commentId + ")]").isNotEmpty());

        // Another user cannot delete developer's comment
        mockMvc.perform(delete("/api/comments/" + commentId)
                .header("Authorization", "Bearer " + otherDevToken))
            .andExpect(status().isForbidden());

        // Owner can delete comment
        mockMvc.perform(delete("/api/comments/" + commentId)
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isNoContent());

        // Existing question comment flow remains functional
        mockMvc.perform(post("/api/questions/" + questionId + "/comments")
                .header("Authorization", "Bearer " + leaderToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("content", "Question-level clarification"))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.targetType").value("QUESTION"));
    }

    @Test
    void adminActivityLog_filtersPaginationSortingAndSecurity() throws Exception {
        // Non-admin roles cannot access admin activity logs
        mockMvc.perform(get("/api/admin/activity").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/activity").header("Authorization", "Bearer " + leaderToken))
            .andExpect(status().isForbidden());

        // Create a snippet as developer so SNIPPET_CREATED activity exists
        mockMvc.perform(post("/api/snippets")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "title", "Activity Log Test Snippet",
                    "language", "Java",
                    "category", "Backend",
                    "description", "Testing admin activity filtering",
                    "code", "class ActivityTest {}",
                    "status", "PUBLISHED"
                ))))
            .andExpect(status().isCreated());

        // Admin access returns paged activity logs
        mockMvc.perform(get("/api/admin/activity?page=0&size=5&sortBy=createdAt&sortDir=desc")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content").isArray())
            .andExpect(jsonPath("$.totalElements").isNumber());

        // Filter by action
        mockMvc.perform(get("/api/admin/activity?action=SNIPPET_CREATED")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content[0].action").value("SNIPPET_CREATED"));

        // Filter by targetType
        mockMvc.perform(get("/api/admin/activity?targetType=USER&sortBy=action&sortDir=asc")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content[0].targetType").value("USER"));

        // Combined filters with date range
        long devId = userRepository.findByEmailIgnoreCase("developer@codeconnect.com").orElseThrow().getId();
        mockMvc.perform(get("/api/admin/activity?userId=" + devId + "&action=LOGIN&targetType=USER&startDate=2020-01-01T00:00:00Z&endDate=2099-12-31T23:59:59Z")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content[0].userId").value(devId));

        // Invalid date range returns 400
        mockMvc.perform(get("/api/admin/activity?startDate=2026-12-28T00:00:00Z&endDate=2026-12-01T00:00:00Z")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isBadRequest());

        // Invalid sort field and pagination return 400
        mockMvc.perform(get("/api/admin/activity?sortBy=invalidField")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/admin/activity?page=-1")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/admin/activity?size=101")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isBadRequest());
    }

    @Test
    void leaderTeamQueries_returnContributionsAndScopedReviewQueue() throws Exception {
        mockMvc.perform(get("/api/leader/contributions")
                .header("Authorization", "Bearer " + leaderToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$").isArray());

        mockMvc.perform(get("/api/leader/review-queue")
                .header("Authorization", "Bearer " + leaderToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$").isArray());

        mockMvc.perform(get("/api/leader/analytics")
                .header("Authorization", "Bearer " + leaderToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.team").value("Frontend Architecture"));
    }

    @Test
    void articlesAndExplore_searchAcrossModulesAndValidateParams() throws Exception {
        // Articles list & invalid sort
        mockMvc.perform(get("/api/articles?page=0&size=10&sortBy=views&sortDir=desc")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content").isArray());

        mockMvc.perform(get("/api/articles?sortBy=invalidField")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/articles/999999")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isNotFound());

        // Create content matching unique keyword
        String keyword = "ExploreToken77";
        mockMvc.perform(post("/api/snippets")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "title", "Snippet " + keyword,
                    "language", "Java",
                    "category", "Backend",
                    "description", "Searchable snippet",
                    "code", "class S {}",
                    "status", "PUBLISHED"
                ))))
            .andExpect(status().isCreated());

        // Private draft from another user must NOT appear in /api/explore
        mockMvc.perform(post("/api/snippets")
                .header("Authorization", "Bearer " + otherDevToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "title", "Secret Draft " + keyword,
                    "language", "Java",
                    "category", "Backend",
                    "description", "Hidden draft",
                    "code", "class D {}",
                    "status", "DRAFT"
                ))))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/discussions")
                .header("Authorization", "Bearer " + leaderToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "title", "Discussion " + keyword,
                    "channel", "Architecture",
                    "content", "Searchable discussion body"
                ))))
            .andExpect(status().isCreated());

        mockMvc.perform(get("/api/explore?q=" + keyword + "&limit=10")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.query").value(keyword))
            .andExpect(jsonPath("$.snippets.length()").value(1))
            .andExpect(jsonPath("$.snippets[0].title").value("Snippet " + keyword))
            .andExpect(jsonPath("$.discussions.length()").value(1))
            .andExpect(jsonPath("$.articles").isArray());

        // Invalid limit returns 400
        mockMvc.perform(get("/api/explore?q=test&limit=0")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/explore?q=test&limit=26")
                .header("Authorization", "Bearer " + devToken))
            .andExpect(status().isBadRequest());
    }

    @Test
    void reactions_toggleLikesAndPreventDuplicateHelpfulVotes() throws Exception {
        // Snippet like toggle
        MvcResult sRes = mockMvc.perform(post("/api/snippets")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "title", "Likeable Snippet", "language", "Java", "category", "Backend",
                    "description", "Testing likes", "code", "class L {}", "status", "PUBLISHED"
                ))))
            .andExpect(status().isCreated())
            .andReturn();
        long snippetId = objectMapper.readTree(sRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(patch("/api/snippets/" + snippetId + "/like").header("Authorization", "Bearer " + leaderToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.active").value(true))
            .andExpect(jsonPath("$.count").value(1));
        mockMvc.perform(patch("/api/snippets/" + snippetId + "/like").header("Authorization", "Bearer " + leaderToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.active").value(false))
            .andExpect(jsonPath("$.count").value(0));

        // Question like & answer helpful vote toggle (no duplicate spam)
        MvcResult qRes = mockMvc.perform(post("/api/questions")
                .header("Authorization", "Bearer " + devToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "title", "Likeable Question", "description", "Testing likes & helpful votes.",
                    "technology", "Java", "tags", Set.of("reaction-test")
                ))))
            .andExpect(status().isCreated())
            .andReturn();
        long questionId = objectMapper.readTree(qRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(patch("/api/questions/" + questionId + "/like").header("Authorization", "Bearer " + leaderToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.active").value(true))
            .andExpect(jsonPath("$.count").value(1));

        MvcResult aRes = mockMvc.perform(post("/api/questions/" + questionId + "/answers")
                .header("Authorization", "Bearer " + leaderToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("content", "Helpful answer."))))
            .andExpect(status().isCreated())
            .andReturn();
        long answerId = objectMapper.readTree(aRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(patch("/api/answers/" + answerId + "/helpful").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.active").value(true))
            .andExpect(jsonPath("$.count").value(1));
        mockMvc.perform(patch("/api/answers/" + answerId + "/helpful").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.active").value(false))
            .andExpect(jsonPath("$.count").value(0));

        // Discussion like toggle
        MvcResult dRes = mockMvc.perform(post("/api/discussions")
                .header("Authorization", "Bearer " + leaderToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "title", "Likeable Discussion", "channel", "Architecture", "content", "Testing likes"
                ))))
            .andExpect(status().isCreated())
            .andReturn();
        long discussionId = objectMapper.readTree(dRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(patch("/api/discussions/" + discussionId + "/like").header("Authorization", "Bearer " + devToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.active").value(true))
            .andExpect(jsonPath("$.count").value(1));
    }

    @Test
    void logoutRevokesToken() throws Exception {
        String freshToken = loginAndGetToken("developer@codeconnect.com", "DevTest@123");
        mockMvc.perform(post("/api/auth/logout").header("Authorization", "Bearer " + freshToken))
            .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + freshToken))
            .andExpect(status().isUnauthorized());
    }
}
