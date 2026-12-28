package com.codeconnect.service;

import com.codeconnect.dto.SnippetDtos;
import com.codeconnect.entity.Answer;
import com.codeconnect.entity.Comment;
import com.codeconnect.entity.Question;
import com.codeconnect.entity.Snippet;
import com.codeconnect.entity.User;
import com.codeconnect.enums.ContentType;
import com.codeconnect.enums.NotificationType;
import com.codeconnect.enums.UserRole;
import com.codeconnect.exception.ForbiddenException;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.mapper.DtoMapper;
import com.codeconnect.repository.AnswerRepository;
import com.codeconnect.repository.CommentRepository;
import com.codeconnect.repository.QuestionRepository;
import com.codeconnect.repository.SnippetRepository;
import com.codeconnect.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final SnippetRepository snippetRepository;
    private final QuestionRepository questionRepository;
    private final AnswerRepository answerRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public CommentService(
        CommentRepository commentRepository,
        SnippetRepository snippetRepository,
        QuestionRepository questionRepository,
        AnswerRepository answerRepository,
        UserRepository userRepository,
        NotificationService notificationService
    ) {
        this.commentRepository = commentRepository;
        this.snippetRepository = snippetRepository;
        this.questionRepository = questionRepository;
        this.answerRepository = answerRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public SnippetDtos.CommentResponse addSnippetComment(Long snippetId, String content, Long authorId) {
        Snippet s = snippetRepository.findById(snippetId)
            .orElseThrow(() -> new ResourceNotFoundException("Snippet not found: " + snippetId));
        User author = userRepository.findById(authorId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + authorId));

        Comment c = new Comment();
        c.setTargetType(ContentType.SNIPPET);
        c.setTargetId(snippetId);
        c.setAuthor(author);
        c.setContent(content.trim());
        Comment saved = commentRepository.save(c);

        notificationService.create(
            s.getAuthor(),
            author,
            NotificationType.COMMENT,
            "New comment on your snippet",
            author.getName() + " commented on \"" + s.getTitle() + "\".",
            "/snippets/" + snippetId
        );
        return DtoMapper.toCommentResponse(saved);
    }

    @Transactional
    public SnippetDtos.CommentResponse addQuestionComment(Long questionId, String content, Long authorId) {
        Question q = questionRepository.findById(questionId)
            .orElseThrow(() -> new ResourceNotFoundException("Question not found: " + questionId));
        User author = userRepository.findById(authorId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + authorId));

        Comment c = new Comment();
        c.setTargetType(ContentType.QUESTION);
        c.setTargetId(questionId);
        c.setAuthor(author);
        c.setContent(content.trim());
        Comment saved = commentRepository.save(c);

        notificationService.create(
            q.getAuthor(),
            author,
            NotificationType.COMMENT,
            "New comment on your question",
            author.getName() + " commented on \"" + q.getTitle() + "\".",
            "/questions/" + questionId
        );
        return DtoMapper.toCommentResponse(saved);
    }

    @Transactional
    public SnippetDtos.CommentResponse addAnswerComment(Long answerId, String content, Long authorId) {
        Answer a = answerRepository.findById(answerId)
            .orElseThrow(() -> new ResourceNotFoundException("Answer not found: " + answerId));
        User author = userRepository.findById(authorId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + authorId));

        Comment c = new Comment();
        c.setTargetType(ContentType.ANSWER);
        c.setTargetId(answerId);
        c.setAuthor(author);
        c.setContent(content.trim());
        Comment saved = commentRepository.save(c);

        notificationService.create(
            a.getAuthor(),
            author,
            NotificationType.COMMENT,
            "New comment on your answer",
            author.getName() + " commented on your answer to \"" + a.getQuestion().getTitle() + "\".",
            "/questions/" + a.getQuestion().getId()
        );
        return DtoMapper.toCommentResponse(saved);
    }

    @Transactional(readOnly = true)
    public SnippetDtos.CommentResponse getCommentById(Long id) {
        Comment c = commentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Comment not found: " + id));
        return DtoMapper.toCommentResponse(c);
    }

    @Transactional
    public void deleteComment(Long id, Long currentUserId, UserRole currentRole) {
        Comment c = commentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Comment not found: " + id));
        if (!c.getAuthor().getId().equals(currentUserId) && currentRole != UserRole.ADMIN) {
            throw new ForbiddenException("You can only delete your own comments.");
        }
        commentRepository.delete(c);
    }
}
