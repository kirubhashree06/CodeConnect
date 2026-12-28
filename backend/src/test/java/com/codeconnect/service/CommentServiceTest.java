package com.codeconnect.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.codeconnect.dto.SnippetDtos;
import com.codeconnect.entity.Answer;
import com.codeconnect.entity.Comment;
import com.codeconnect.entity.Question;
import com.codeconnect.entity.User;
import com.codeconnect.enums.ContentType;
import com.codeconnect.enums.NotificationType;
import com.codeconnect.enums.UserRole;
import com.codeconnect.exception.ForbiddenException;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.repository.*;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class CommentServiceTest {

    @Mock
    private CommentRepository commentRepository;
    @Mock
    private SnippetRepository snippetRepository;
    @Mock
    private QuestionRepository questionRepository;
    @Mock
    private AnswerRepository answerRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private CommentService commentService;

    @Test
    void addAnswerComment_success_savesAndNotifiesAuthor() {
        User answerAuthor = new User();
        answerAuthor.setId(1L);
        answerAuthor.setName("Leader");
        User commenter = new User();
        commenter.setId(2L);
        commenter.setName("Developer");

        Question q = new Question();
        q.setId(10L);
        q.setTitle("Test Question");
        Answer a = new Answer();
        a.setId(20L);
        a.setAuthor(answerAuthor);
        a.setQuestion(q);

        when(answerRepository.findById(20L)).thenReturn(Optional.of(a));
        when(userRepository.findById(2L)).thenReturn(Optional.of(commenter));
        when(commentRepository.save(any(Comment.class))).thenAnswer(inv -> {
            Comment c = inv.getArgument(0);
            c.setId(99L);
            return c;
        });

        SnippetDtos.CommentResponse res = commentService.addAnswerComment(20L, "  Helpful explanation!  ", 2L);

        assertEquals(99L, res.id());
        assertEquals(ContentType.ANSWER, res.targetType());
        assertEquals(20L, res.targetId());
        assertEquals(2L, res.authorId());
        assertEquals("Helpful explanation!", res.content());
        verify(notificationService).create(
            eq(answerAuthor), eq(commenter), eq(NotificationType.COMMENT),
            eq("New comment on your answer"), anyString(), eq("/questions/10")
        );
    }

    @Test
    void addAnswerComment_nonExistentAnswer_throwsNotFound() {
        when(answerRepository.findById(999L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () ->
            commentService.addAnswerComment(999L, "Nice!", 2L)
        );
        verify(commentRepository, never()).save(any(Comment.class));
        verify(notificationService, never()).create(any(), any(), any(), any(), any(), any());
    }

    @Test
    void deleteComment_nonOwnerDeveloper_throwsForbidden() {
        User owner = new User();
        owner.setId(1L);
        Comment c = new Comment();
        c.setId(55L);
        c.setAuthor(owner);
        when(commentRepository.findById(55L)).thenReturn(Optional.of(c));

        assertThrows(ForbiddenException.class, () ->
            commentService.deleteComment(55L, 2L, UserRole.DEVELOPER)
        );
        verify(commentRepository, never()).delete(any(Comment.class));
    }

    @Test
    void deleteComment_adminAllowed() {
        User owner = new User();
        owner.setId(1L);
        Comment c = new Comment();
        c.setId(55L);
        c.setAuthor(owner);
        when(commentRepository.findById(55L)).thenReturn(Optional.of(c));

        commentService.deleteComment(55L, 99L, UserRole.ADMIN);
        verify(commentRepository).delete(c);
    }
}
