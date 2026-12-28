package com.codeconnect.mapper;

import com.codeconnect.dto.AuthDtos;
import com.codeconnect.dto.CollaborationDtos;
import com.codeconnect.dto.QuestionDtos;
import com.codeconnect.dto.SnippetDtos;
import com.codeconnect.entity.*;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

public final class DtoMapper {

    private DtoMapper() {}

    public static AuthDtos.UserResponse toUserResponse(User u) {
        AuthDtos.NotificationPrefsDto prefs = new AuthDtos.NotificationPrefsDto(
            u.isNotifAnswers(),
            u.isNotifComments(),
            u.isNotifLikes(),
            u.isNotifBookmarks(),
            u.isNotifTeamUpdates(),
            u.isNotifAnnouncements()
        );
        return new AuthDtos.UserResponse(
            u.getId(),
            u.getEmployeeId(),
            u.getName(),
            u.getEmail(),
            u.getRole(),
            u.getDepartment(),
            u.getTeam(),
            u.getDesignation(),
            u.getAvatarUrl(),
            u.getAvatarTint(),
            u.getSkills(),
            u.getJoinedDate(),
            u.getStatus(),
            u.getBio(),
            u.getLocation(),
            prefs,
            u.getCreatedAt(),
            u.getUpdatedAt()
        );
    }

    public static SnippetDtos.CommentResponse toCommentResponse(Comment c) {
        return new SnippetDtos.CommentResponse(
            c.getId(),
            c.getTargetType(),
            c.getTargetId(),
            c.getAuthor().getId(),
            c.getAuthor().getName(),
            c.getContent(),
            c.getCreatedAt()
        );
    }

    public static SnippetDtos.SnippetResponse toSnippetResponse(Snippet s, List<Comment> comments) {
        Set<String> tagNames = s.getTags().stream().map(Tag::getName).collect(Collectors.toSet());
        SnippetDtos.InputOutputExample io = (s.getSampleInput() != null || s.getSampleOutput() != null)
            ? new SnippetDtos.InputOutputExample(s.getSampleInput(), s.getSampleOutput())
            : null;
        List<SnippetDtos.CommentResponse> commentResponses = comments.stream()
            .map(DtoMapper::toCommentResponse)
            .toList();
        return new SnippetDtos.SnippetResponse(
            s.getId(),
            s.getTitle(),
            s.getLanguage(),
            s.getCategory() != null ? s.getCategory().getId() : null,
            s.getCategory() != null ? s.getCategory().getName() : null,
            s.getAuthor().getId(),
            s.getAuthor().getName(),
            s.getDescription(),
            s.getExplanation(),
            s.getCode(),
            io,
            tagNames,
            s.getViews(),
            s.getLikes(),
            s.getStatus(),
            commentResponses,
            s.getCreatedAt(),
            s.getUpdatedAt()
        );
    }

    public static QuestionDtos.AnswerResponse toAnswerResponse(Answer a, List<Comment> comments) {
        return new QuestionDtos.AnswerResponse(
            a.getId(),
            a.getQuestion().getId(),
            a.getAuthor().getId(),
            a.getAuthor().getName(),
            a.getContent(),
            a.getCode(),
            a.getLanguage(),
            a.getHelpfulVotes(),
            a.isAccepted(),
            comments.stream().map(DtoMapper::toCommentResponse).toList(),
            a.getCreatedAt(),
            a.getUpdatedAt()
        );
    }

    public static QuestionDtos.QuestionResponse toQuestionResponse(Question q, int answerCount, List<Comment> comments) {
        Set<String> tagNames = q.getTags().stream().map(Tag::getName).collect(Collectors.toSet());
        return new QuestionDtos.QuestionResponse(
            q.getId(),
            q.getTitle(),
            q.getDescription(),
            q.getTechnology(),
            q.getErrorMessage(),
            q.getCodeExample(),
            q.getCodeLanguage(),
            q.getAuthor().getId(),
            q.getAuthor().getName(),
            tagNames,
            q.getViews(),
            q.getLikes(),
            q.getStatus(),
            answerCount,
            comments.stream().map(DtoMapper::toCommentResponse).toList(),
            q.getCreatedAt(),
            q.getUpdatedAt()
        );
    }

    public static CollaborationDtos.DiscussionReplyResponse toDiscussionReplyResponse(DiscussionReply r) {
        return new CollaborationDtos.DiscussionReplyResponse(
            r.getId(),
            r.getDiscussion().getId(),
            r.getAuthor().getId(),
            r.getAuthor().getName(),
            r.getContent(),
            r.getLikes(),
            r.getCreatedAt()
        );
    }

    public static CollaborationDtos.DiscussionResponse toDiscussionResponse(Discussion d, List<DiscussionReply> replies) {
        Set<String> tagNames = d.getTags().stream().map(Tag::getName).collect(Collectors.toSet());
        return new CollaborationDtos.DiscussionResponse(
            d.getId(),
            d.getTitle(),
            d.getChannel(),
            d.getAuthor().getId(),
            d.getAuthor().getName(),
            d.getContent(),
            tagNames,
            d.getViews(),
            d.getLikes(),
            replies.stream().map(DtoMapper::toDiscussionReplyResponse).toList(),
            d.getCreatedAt(),
            d.getUpdatedAt()
        );
    }

    public static CollaborationDtos.NotificationResponse toNotificationResponse(Notification n) {
        return new CollaborationDtos.NotificationResponse(
            n.getId(),
            n.getType(),
            n.getTitle(),
            n.getMessage(),
            n.getTargetPath(),
            n.isRead(),
            n.getActor() != null ? n.getActor().getId() : null,
            n.getActor() != null ? n.getActor().getName() : null,
            n.getCreatedAt()
        );
    }

    public static CollaborationDtos.CategoryResponse toCategoryResponse(Category c, long itemCount) {
        return new CollaborationDtos.CategoryResponse(
            c.getId(),
            c.getName(),
            c.getSlug(),
            c.getDescription(),
            c.getType(),
            c.getColorHex(),
            itemCount
        );
    }

    public static CollaborationDtos.ReportResponse toReportResponse(Report r) {
        return new CollaborationDtos.ReportResponse(
            r.getId(),
            r.getContentType(),
            r.getContentId(),
            r.getContentTitle(),
            r.getReporter().getId(),
            r.getReporter().getName(),
            r.getReviewer() != null ? r.getReviewer().getId() : null,
            r.getReviewer() != null ? r.getReviewer().getName() : null,
            r.getReason(),
            r.getStatus(),
            r.getNotes(),
            r.getCreatedAt(),
            r.getUpdatedAt()
        );
    }

    public static CollaborationDtos.ActivityLogResponse toActivityLogResponse(ActivityLog log) {
        return new CollaborationDtos.ActivityLogResponse(
            log.getId(),
            log.getUser().getId(),
            log.getUser().getName(),
            log.getUser().getTeam(),
            log.getAction(),
            log.getTargetType(),
            log.getTargetId(),
            log.getDetails(),
            log.getCreatedAt()
        );
    }
}
