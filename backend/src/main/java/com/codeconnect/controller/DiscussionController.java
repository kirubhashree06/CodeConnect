package com.codeconnect.controller;

import com.codeconnect.dto.CollaborationDtos;
import com.codeconnect.security.SecurityUtils;
import com.codeconnect.service.DiscussionService;
import com.codeconnect.service.ReactionService;
import com.codeconnect.util.PaginationUtils;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/discussions")
public class DiscussionController {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("createdAt", "updatedAt", "title", "views", "likes");

    private final DiscussionService discussionService;
    private final ReactionService reactionService;

    public DiscussionController(DiscussionService discussionService, ReactionService reactionService) {
        this.discussionService = discussionService;
        this.reactionService = reactionService;
    }

    @GetMapping
    public ResponseEntity<Page<CollaborationDtos.DiscussionResponse>> listDiscussions(
        @RequestParam(required = false) String channel,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String tag,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "desc") String sortDir
    ) {
        Pageable pageable = PaginationUtils.buildPageRequest(page, size, sortBy, sortDir, ALLOWED_SORT_FIELDS);
        return ResponseEntity.ok(discussionService.searchDiscussions(channel, q, tag, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CollaborationDtos.DiscussionResponse> getDiscussion(@PathVariable Long id) {
        return ResponseEntity.ok(discussionService.getById(id));
    }

    @PostMapping
    public ResponseEntity<CollaborationDtos.DiscussionResponse> createDiscussion(
        @Valid @RequestBody CollaborationDtos.DiscussionRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(discussionService.create(request, SecurityUtils.getCurrentUserId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CollaborationDtos.DiscussionResponse> updateDiscussion(
        @PathVariable Long id,
        @Valid @RequestBody CollaborationDtos.DiscussionRequest request
    ) {
        return ResponseEntity.ok(discussionService.update(
            id, request, SecurityUtils.getCurrentUserId(), SecurityUtils.getCurrentUserRole()
        ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDiscussion(@PathVariable Long id) {
        discussionService.delete(id, SecurityUtils.getCurrentUserId(), SecurityUtils.getCurrentUserRole());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/replies")
    public ResponseEntity<List<CollaborationDtos.DiscussionReplyResponse>> getReplies(@PathVariable Long id) {
        return ResponseEntity.ok(discussionService.getReplies(id));
    }

    @PostMapping("/{id}/replies")
    public ResponseEntity<CollaborationDtos.DiscussionReplyResponse> addReply(
        @PathVariable Long id,
        @Valid @RequestBody CollaborationDtos.DiscussionReplyRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(discussionService.addReply(id, request.content(), SecurityUtils.getCurrentUserId()));
    }

    @DeleteMapping("/{id}/replies/{replyId}")
    public ResponseEntity<Void> deleteReply(@PathVariable Long id, @PathVariable Long replyId) {
        discussionService.deleteReply(
            id, replyId, SecurityUtils.getCurrentUserId(), SecurityUtils.getCurrentUserRole()
        );
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/like")
    public ResponseEntity<ReactionService.ReactionToggleResponse> toggleLike(@PathVariable Long id) {
        return ResponseEntity.ok(reactionService.toggleDiscussionLike(id, SecurityUtils.getCurrentUserId()));
    }
}
