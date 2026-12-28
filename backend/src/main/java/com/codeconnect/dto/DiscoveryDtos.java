package com.codeconnect.dto;

import java.time.Instant;
import java.util.List;

public final class DiscoveryDtos {

    private DiscoveryDtos() {}

    public record ArticleResponse(
        Long id,
        String title,
        Long categoryId,
        String category,
        Long authorId,
        String authorName,
        String summary,
        String content,
        String readTime,
        int views,
        Instant createdAt,
        Instant updatedAt
    ) {}

    public record ExploreResponse(
        String query,
        List<SnippetDtos.SnippetResponse> snippets,
        List<QuestionDtos.QuestionResponse> questions,
        List<CollaborationDtos.DiscussionResponse> discussions,
        List<ArticleResponse> articles
    ) {}
}
