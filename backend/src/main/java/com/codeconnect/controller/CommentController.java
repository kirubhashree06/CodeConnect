package com.codeconnect.controller;

import com.codeconnect.dto.SnippetDtos;
import com.codeconnect.security.SecurityUtils;
import com.codeconnect.service.CommentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<SnippetDtos.CommentResponse> getComment(@PathVariable Long id) {
        return ResponseEntity.ok(commentService.getCommentById(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteComment(@PathVariable Long id) {
        commentService.deleteComment(id, SecurityUtils.getCurrentUserId(), SecurityUtils.getCurrentUserRole());
        return ResponseEntity.noContent().build();
    }
}
