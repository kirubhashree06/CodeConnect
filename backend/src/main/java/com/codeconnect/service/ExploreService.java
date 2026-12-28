package com.codeconnect.service;

import com.codeconnect.dto.CollaborationDtos;
import com.codeconnect.dto.DiscoveryDtos;
import com.codeconnect.enums.UserRole;
import com.codeconnect.exception.BadRequestException;
import com.codeconnect.mapper.DtoMapper;
import com.codeconnect.repository.DiscussionReplyRepository;
import com.codeconnect.repository.DiscussionRepository;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ExploreService {

    private static final int MAX_EXPLORE_LIMIT = 25;

    private final SnippetService snippetService;
    private final QuestionService questionService;
    private final ArticleService articleService;
    private final DiscussionRepository discussionRepository;
    private final DiscussionReplyRepository discussionReplyRepository;

    public ExploreService(
        SnippetService snippetService,
        QuestionService questionService,
        ArticleService articleService,
        DiscussionRepository discussionRepository,
        DiscussionReplyRepository discussionReplyRepository
    ) {
        this.snippetService = snippetService;
        this.questionService = questionService;
        this.articleService = articleService;
        this.discussionRepository = discussionRepository;
        this.discussionReplyRepository = discussionReplyRepository;
    }

    @Transactional(readOnly = true)
    public DiscoveryDtos.ExploreResponse searchAll(String query, int limit, Long currentUserId, UserRole currentRole) {
        if (limit < 1 || limit > MAX_EXPLORE_LIMIT) {
            throw new BadRequestException("Limit must be between 1 and " + MAX_EXPLORE_LIMIT + ".");
        }
        String cleanQuery = query != null ? query.trim() : "";
        PageRequest pageable = PageRequest.of(0, limit, Sort.by("createdAt").descending());

        var snippets = snippetService.searchSnippets(
            cleanQuery, null, null, null, null, currentUserId, currentRole, pageable
        ).getContent();

        var questions = questionService.listQuestions(cleanQuery, null, null, null, pageable).getContent();

        List<CollaborationDtos.DiscussionResponse> discussions = (cleanQuery.isEmpty()
            ? discussionRepository.findAll(pageable)
            : discussionRepository.searchByKeyword(cleanQuery, pageable))
            .map(d -> DtoMapper.toDiscussionResponse(
                d, discussionReplyRepository.findByDiscussionIdOrderByCreatedAtAsc(d.getId())
            ))
            .getContent();

        var articles = articleService.listArticles(cleanQuery, null, pageable).getContent();

        return new DiscoveryDtos.ExploreResponse(cleanQuery, snippets, questions, discussions, articles);
    }
}
