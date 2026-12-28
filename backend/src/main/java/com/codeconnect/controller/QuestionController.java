package com.codeconnect.controller;

import com.codeconnect.dto.QuestionDtos;
import com.codeconnect.dto.SnippetDtos;
import com.codeconnect.enums.QuestionStatus;
import com.codeconnect.security.SecurityUtils;
import com.codeconnect.service.CommentService;
import com.codeconnect.service.QuestionService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class QuestionController {

    private final QuestionService questionService;
    private final CommentService commentService;

    public QuestionController(QuestionService questionService, CommentService commentService) {
        this.questionService = questionService;
        this.commentService = commentService;
    }

    @GetMapping("/questions")
    public ResponseEntity<Page<QuestionDtos.QuestionResponse>> listQuestions(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String technology,
        @RequestParam(required = false) QuestionStatus status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "desc") String sortDir
    ) {
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        return ResponseEntity.ok(questionService.listQuestions(
            q, technology, status, PageRequest.of(page, Math.min(size, 100), sort)
        ));
    }

    @GetMapping("/questions/{id}")
    public ResponseEntity<QuestionDtos.QuestionResponse> getQuestion(@PathVariable Long id) {
        return ResponseEntity.ok(questionService.getQuestionById(id));
    }

    @PostMapping("/questions")
    public ResponseEntity<QuestionDtos.QuestionResponse> createQuestion(@Valid @RequestBody QuestionDtos.QuestionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(questionService.createQuestion(request, SecurityUtils.getCurrentUserId()));
    }

    @PutMapping("/questions/{id}")
    public ResponseEntity<QuestionDtos.QuestionResponse> updateQuestion(
        @PathVariable Long id,
        @Valid @RequestBody QuestionDtos.QuestionRequest request
    ) {
        return ResponseEntity.ok(questionService.updateQuestion(
            id, request, SecurityUtils.getCurrentUserId(), SecurityUtils.getCurrentUserRole()
        ));
    }

    @DeleteMapping("/questions/{id}")
    public ResponseEntity<Void> deleteQuestion(@PathVariable Long id) {
        questionService.deleteQuestion(id, SecurityUtils.getCurrentUserId(), SecurityUtils.getCurrentUserRole());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/questions/{id}/answers")
    public ResponseEntity<List<QuestionDtos.AnswerResponse>> getAnswers(@PathVariable Long id) {
        return ResponseEntity.ok(questionService.getAnswers(id));
    }

    @PostMapping("/questions/{id}/answers")
    public ResponseEntity<QuestionDtos.AnswerResponse> addAnswer(
        @PathVariable Long id,
        @Valid @RequestBody QuestionDtos.AnswerRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(questionService.addAnswer(id, request, SecurityUtils.getCurrentUserId()));
    }

    @PutMapping("/answers/{id}")
    public ResponseEntity<QuestionDtos.AnswerResponse> updateAnswer(
        @PathVariable Long id,
        @Valid @RequestBody QuestionDtos.AnswerRequest request
    ) {
        return ResponseEntity.ok(questionService.updateAnswer(
            id, request, SecurityUtils.getCurrentUserId(), SecurityUtils.getCurrentUserRole()
        ));
    }

    @DeleteMapping("/answers/{id}")
    public ResponseEntity<Void> deleteAnswer(@PathVariable Long id) {
        questionService.deleteAnswer(id, SecurityUtils.getCurrentUserId(), SecurityUtils.getCurrentUserRole());
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/questions/{id}/answers/{answerId}/accept")
    public ResponseEntity<QuestionDtos.AnswerResponse> acceptAnswer(
        @PathVariable Long id,
        @PathVariable Long answerId
    ) {
        return ResponseEntity.ok(questionService.acceptAnswer(
            id, answerId, SecurityUtils.getCurrentUserId(), SecurityUtils.getCurrentUserRole()
        ));
    }

    @PatchMapping("/answers/{id}/helpful")
    public ResponseEntity<QuestionDtos.AnswerResponse> upvoteHelpful(@PathVariable Long id) {
        return ResponseEntity.ok(questionService.upvoteHelpful(id));
    }

    @PostMapping("/questions/{id}/comments")
    public ResponseEntity<SnippetDtos.CommentResponse> addComment(
        @PathVariable Long id,
        @Valid @RequestBody SnippetDtos.CommentRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(commentService.addQuestionComment(id, request.content(), SecurityUtils.getCurrentUserId()));
    }
}
