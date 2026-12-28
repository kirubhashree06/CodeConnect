package com.codeconnect.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.codeconnect.entity.Answer;
import com.codeconnect.entity.Question;
import com.codeconnect.entity.User;
import com.codeconnect.enums.ContentType;
import com.codeconnect.enums.QuestionStatus;
import com.codeconnect.enums.UserRole;
import com.codeconnect.exception.ForbiddenException;
import com.codeconnect.repository.*;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class QuestionServiceTest {

    @Mock
    private QuestionRepository questionRepository;
    @Mock
    private AnswerRepository answerRepository;
    @Mock
    private CommentRepository commentRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private TagService tagService;
    @Mock
    private NotificationService notificationService;
    @Mock
    private ActivityLogService activityLogService;

    @InjectMocks
    private QuestionService questionService;

    @Test
    void deleteAnswer_lastAnswerOnAnsweredQuestion_revertsStatusToOpen() {
        User author = new User();
        author.setId(10L);

        Question question = new Question();
        question.setId(50L);
        question.setStatus(QuestionStatus.ANSWERED);

        Answer answer = new Answer();
        answer.setId(77L);
        answer.setAuthor(author);
        answer.setQuestion(question);

        when(answerRepository.findById(77L)).thenReturn(Optional.of(answer));
        when(answerRepository.countByQuestionId(50L)).thenReturn(0L);

        questionService.deleteAnswer(77L, 10L, UserRole.DEVELOPER);

        verify(commentRepository).deleteByTargetTypeAndTargetId(ContentType.ANSWER, 77L);
        verify(answerRepository).delete(answer);
        assertEquals(QuestionStatus.OPEN, question.getStatus());
        verify(questionRepository).save(question);
    }

    @Test
    void deleteAnswer_otherAnswersRemain_keepsAnsweredStatus() {
        User author = new User();
        author.setId(10L);

        Question question = new Question();
        question.setId(50L);
        question.setStatus(QuestionStatus.ANSWERED);

        Answer answer = new Answer();
        answer.setId(77L);
        answer.setAuthor(author);
        answer.setQuestion(question);

        when(answerRepository.findById(77L)).thenReturn(Optional.of(answer));
        when(answerRepository.countByQuestionId(50L)).thenReturn(1L);

        questionService.deleteAnswer(77L, 10L, UserRole.DEVELOPER);

        assertEquals(QuestionStatus.ANSWERED, question.getStatus());
        verify(questionRepository, never()).save(any(Question.class));
    }

    @Test
    void deleteAnswer_nonOwnerDeveloper_throwsForbidden() {
        User author = new User();
        author.setId(10L);

        Answer answer = new Answer();
        answer.setId(77L);
        answer.setAuthor(author);

        when(answerRepository.findById(77L)).thenReturn(Optional.of(answer));

        assertThrows(ForbiddenException.class, () ->
            questionService.deleteAnswer(77L, 20L, UserRole.DEVELOPER)
        );
        verify(answerRepository, never()).delete(any(Answer.class));
    }
}
