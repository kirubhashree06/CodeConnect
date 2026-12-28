package com.codeconnect.dto;

import com.codeconnect.enums.ContentType;
import com.codeconnect.enums.SnippetStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.Set;

public final class SnippetDtos {

    private SnippetDtos() {}

    public record InputOutputExample(String input, String output) {}

    public record CommentRequest(
        @NotBlank(message = "Comment content is required") @Size(max = 3000) String content
    ) {}

    public record CommentResponse(
        Long id,
        ContentType targetType,
        Long targetId,
        Long authorId,
        String authorName,
        String content,
        Instant createdAt
    ) {}

    public record SnippetRequest(
        @NotBlank(message = "Title is required") @Size(max = 200) String title,
        @NotBlank(message = "Language is required") @Size(max = 60) String language,
        Long categoryId,
        String category,
        @NotBlank(message = "Description is required") String description,
        String explanation,
        @NotBlank(message = "Code is required") String code,
        String sampleInput,
        String sampleOutput,
        Set<String> tags,
        SnippetStatus status
    ) {}

    public record SnippetResponse(
        Long id,
        String title,
        String language,
        Long categoryId,
        String category,
        Long authorId,
        String authorName,
        String description,
        String explanation,
        String code,
        InputOutputExample inputOutputExample,
        Set<String> tags,
        int views,
        int likes,
        SnippetStatus status,
        List<CommentResponse> comments,
        Instant createdAt,
        Instant updatedAt
    ) {}
}
