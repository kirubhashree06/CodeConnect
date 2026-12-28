package com.codeconnect.controller;

import com.codeconnect.dto.DiscoveryDtos;
import com.codeconnect.service.ArticleService;
import com.codeconnect.util.PaginationUtils;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/articles")
public class ArticleController {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
        "createdAt", "updatedAt", "title", "views"
    );

    private final ArticleService articleService;

    public ArticleController(ArticleService articleService) {
        this.articleService = articleService;
    }

    @GetMapping
    public ResponseEntity<Page<DiscoveryDtos.ArticleResponse>> listArticles(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String category,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "desc") String sortDir
    ) {
        Pageable pageable = PaginationUtils.buildPageRequest(page, size, sortBy, sortDir, ALLOWED_SORT_FIELDS);
        return ResponseEntity.ok(articleService.listArticles(q, category, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DiscoveryDtos.ArticleResponse> getArticle(@PathVariable Long id) {
        return ResponseEntity.ok(articleService.getArticleById(id));
    }
}
