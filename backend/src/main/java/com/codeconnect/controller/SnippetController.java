package com.codeconnect.controller;

import com.codeconnect.dto.SnippetDtos;
import com.codeconnect.enums.SnippetStatus;
import com.codeconnect.security.SecurityUtils;
import com.codeconnect.service.CommentService;
import com.codeconnect.service.ReactionService;
import com.codeconnect.service.SnippetService;
import com.codeconnect.util.PaginationUtils;
import jakarta.validation.Valid;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/snippets")
public class SnippetController {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
        "createdAt", "updatedAt", "title", "language", "views", "likes"
    );

    private final SnippetService snippetService;
    private final CommentService commentService;
    private final ReactionService reactionService;

    public SnippetController(
        SnippetService snippetService,
        CommentService commentService,
        ReactionService reactionService
    ) {
        this.snippetService = snippetService;
        this.commentService = commentService;
        this.reactionService = reactionService;
    }

    @GetMapping
    public ResponseEntity<Page<SnippetDtos.SnippetResponse>> listSnippets(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String language,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String tag,
        @RequestParam(required = false) SnippetStatus status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "desc") String sortDir
    ) {
        Pageable pageable = PaginationUtils.buildPageRequest(page, size, sortBy, sortDir, ALLOWED_SORT_FIELDS);
        Page<SnippetDtos.SnippetResponse> result = snippetService.searchSnippets(
            q, language, category, tag, status,
            SecurityUtils.getCurrentUserId(), SecurityUtils.getCurrentUserRole(),
            pageable
        );
        return ResponseEntity.ok(result);
    }

    @GetMapping("/search")
    public ResponseEntity<Page<SnippetDtos.SnippetResponse>> searchSnippets(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String language,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String tag,
        @RequestParam(required = false) SnippetStatus status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "desc") String sortDir
    ) {
        return listSnippets(q, language, category, tag, status, page, size, sortBy, sortDir);
    }

    @GetMapping("/{id}")
    public ResponseEntity<SnippetDtos.SnippetResponse> getSnippet(@PathVariable Long id) {
        return ResponseEntity.ok(snippetService.getSnippetById(
            id, SecurityUtils.getCurrentUserId(), SecurityUtils.getCurrentUserRole()
        ));
    }

    @PostMapping
    public ResponseEntity<SnippetDtos.SnippetResponse> createSnippet(@Valid @RequestBody SnippetDtos.SnippetRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(snippetService.createSnippet(request, SecurityUtils.getCurrentUserId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SnippetDtos.SnippetResponse> updateSnippet(
        @PathVariable Long id,
        @Valid @RequestBody SnippetDtos.SnippetRequest request
    ) {
        return ResponseEntity.ok(snippetService.updateSnippet(
            id, request, SecurityUtils.getCurrentUserId(), SecurityUtils.getCurrentUserRole()
        ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSnippet(@PathVariable Long id) {
        snippetService.deleteSnippet(id, SecurityUtils.getCurrentUserId(), SecurityUtils.getCurrentUserRole());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<SnippetDtos.CommentResponse> addComment(
        @PathVariable Long id,
        @Valid @RequestBody SnippetDtos.CommentRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(commentService.addSnippetComment(id, request.content(), SecurityUtils.getCurrentUserId()));
    }

    @PatchMapping("/{id}/like")
    public ResponseEntity<ReactionService.ReactionToggleResponse> toggleLike(@PathVariable Long id) {
        return ResponseEntity.ok(reactionService.toggleSnippetLike(id, SecurityUtils.getCurrentUserId()));
    }
}
