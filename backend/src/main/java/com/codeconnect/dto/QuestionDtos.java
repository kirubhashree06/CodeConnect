package com.codeconnect.dto;

import com.codeconnect.enums.QuestionStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.Set;

public final class QuestionDtos {

    private QuestionDtos() {}

    public record QuestionRequest(
        @NotBlank(message = "Title is required") @Size(max = 250) String title,
        @NotBlank(message = "Description is required") String description,
        @NotBlank(message = "Technology is required") @Size(max = 80) String technology,
        String errorMessage,
        String codeExample,
        String codeLanguage,
        Set<String> tags
    ) {}

    public record AnswerRequest(
        @NotBlank(message = "Answer content is required") String content,
        String code,
        String language
    ) {}

    public record AnswerResponse(
        Long id,
        Long questionId,
        Long authorId,
        String authorName,
        String content,
        String code,
        String language,
        int helpfulVotes,
        boolean isAccepted,
        List<SnippetDtos.CommentResponse> comments,
        Instant createdAt,
        Instant updatedAt
    ) {}

    public record QuestionResponse(
        Long id,
        String title,
        String description,
        String technology,
        String errorMessage,
        String codeExample,
        String codeLanguage,
        Long authorId,
        String authorName,
        Set<String> tags,
        int views,
        int likes,
        QuestionStatus status,
        int answerCount,
        List<SnippetDtos.CommentResponse> comments,
        Instant createdAt,
        Instant updatedAt
    ) {}
}
