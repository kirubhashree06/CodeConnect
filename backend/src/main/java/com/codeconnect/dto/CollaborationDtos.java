package com.codeconnect.dto;

import com.codeconnect.enums.CategoryType;
import com.codeconnect.enums.ContentType;
import com.codeconnect.enums.NotificationType;
import com.codeconnect.enums.ReportStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;

public final class CollaborationDtos {

    private CollaborationDtos() {}

    public record BookmarkRequest(
        @NotNull(message = "Target type is required") ContentType targetType,
        @NotNull(message = "Target ID is required") Long targetId
    ) {}

    public record BookmarkResponse(
        Long id,
        Long userId,
        ContentType targetType,
        Long targetId,
        Instant createdAt
    ) {}

    public record DiscussionRequest(
        @NotBlank(message = "Title is required") @Size(max = 250) String title,
        @NotBlank(message = "Channel is required") @Size(max = 80) String channel,
        @NotBlank(message = "Content is required") String content,
        Set<String> tags
    ) {}

    public record DiscussionReplyRequest(
        @NotBlank(message = "Reply content is required") String content
    ) {}

    public record DiscussionReplyResponse(
        Long id,
        Long discussionId,
        Long authorId,
        String authorName,
        String content,
        int likes,
        Instant createdAt
    ) {}

    public record DiscussionResponse(
        Long id,
        String title,
        String channel,
        Long authorId,
        String authorName,
        String content,
        Set<String> tags,
        int views,
        int likes,
        List<DiscussionReplyResponse> replies,
        Instant createdAt,
        Instant updatedAt
    ) {}

    public record NotificationResponse(
        Long id,
        NotificationType type,
        String title,
        String message,
        String targetPath,
        boolean read,
        Long actorId,
        String actorName,
        Instant createdAt
    ) {}

    public record CategoryRequest(
        @NotBlank(message = "Category name is required") @Size(max = 100) String name,
        @Size(max = 500) String description,
        CategoryType type,
        @Size(max = 16) String colorHex
    ) {}

    public record CategoryResponse(
        Long id,
        String name,
        String slug,
        String description,
        CategoryType type,
        String colorHex,
        long itemCount
    ) {}

    public record ReportRequest(
        @NotNull ContentType contentType,
        @NotNull Long contentId,
        @NotBlank @Size(max = 250) String contentTitle,
        @NotBlank String reason
    ) {}

    public record ReportUpdateRequest(
        @NotNull ReportStatus status,
        String notes
    ) {}

    public record ReportResponse(
        Long id,
        ContentType contentType,
        Long contentId,
        String contentTitle,
        Long reporterId,
        String reporterName,
        Long reviewerId,
        String reviewerName,
        String reason,
        ReportStatus status,
        String notes,
        Instant createdAt,
        Instant updatedAt
    ) {}

    public record ActivityLogResponse(
        Long id,
        Long userId,
        String userName,
        String team,
        String action,
        String targetType,
        Long targetId,
        String details,
        Instant createdAt
    ) {}

    public record AdminDashboardResponse(
        long totalUsers,
        long activeUsers,
        long totalSnippets,
        long publishedSnippets,
        long totalQuestions,
        long answeredQuestions,
        long totalAnswers,
        long acceptedAnswers,
        long totalDiscussions,
        long pendingReports,
        long totalCategories
    ) {}

    public record AdminAnalyticsResponse(
        Map<String, Long> snippetsByLanguage,
        Map<String, Long> usersByRole,
        Map<String, Long> reportsByStatus,
        long openQuestions,
        long answeredQuestions,
        long flaggedSnippets
    ) {}

    public record LeaderDashboardResponse(
        String team,
        long teamSize,
        long activeTeamMembers,
        long teamSnippets,
        long teamQuestions,
        long unansweredQuestions,
        long teamAnswers,
        long teamDiscussions,
        long pendingReviewCount
    ) {}

    public record MemberContributionResponse(
        Long userId,
        String name,
        String designation,
        long snippets,
        long questions,
        long answers,
        long totalContributions
    ) {}

    public record LeaderAnalyticsResponse(
        String team,
        Map<String, Long> snippetsByLanguage,
        List<MemberContributionResponse> topContributors
    ) {}
}
