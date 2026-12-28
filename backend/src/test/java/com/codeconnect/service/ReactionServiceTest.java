package com.codeconnect.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.codeconnect.entity.Answer;
import com.codeconnect.entity.Snippet;
import com.codeconnect.entity.User;
import com.codeconnect.entity.UserReaction;
import com.codeconnect.enums.ContentType;
import com.codeconnect.enums.NotificationType;
import com.codeconnect.enums.ReactionType;
import com.codeconnect.repository.*;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ReactionServiceTest {

    @Mock private UserReactionRepository reactionRepository;
    @Mock private UserRepository userRepository;
    @Mock private SnippetRepository snippetRepository;
    @Mock private QuestionRepository questionRepository;
    @Mock private AnswerRepository answerRepository;
    @Mock private DiscussionRepository discussionRepository;
    @Mock private NotificationService notificationService;

    @InjectMocks
    private ReactionService reactionService;

    private User author;
    private User voter;

    @BeforeEach
    void setUp() {
        author = new User();
        author.setId(1L);
        author.setName("Author");
        voter = new User();
        voter.setId(2L);
        voter.setName("Voter");
    }

    @Test
    void toggleAnswerHelpful_firstCallAddsVote_secondCallRemovesVote() {
        Answer answer = new Answer();
        answer.setId(10L);
        answer.setAuthor(author);
        answer.setHelpfulVotes(0);
        when(answerRepository.findById(10L)).thenReturn(Optional.of(answer));
        when(userRepository.findById(2L)).thenReturn(Optional.of(voter));
        when(reactionRepository.findByUserIdAndTargetTypeAndTargetIdAndReactionType(2L, ContentType.ANSWER, 10L, ReactionType.HELPFUL))
            .thenReturn(Optional.empty());

        var added = reactionService.toggleAnswerHelpful(10L, 2L);
        assertTrue(added.active());
        assertEquals(1, added.count());
        verify(reactionRepository).save(any(UserReaction.class));

        UserReaction existing = new UserReaction();
        when(reactionRepository.findByUserIdAndTargetTypeAndTargetIdAndReactionType(2L, ContentType.ANSWER, 10L, ReactionType.HELPFUL))
            .thenReturn(Optional.of(existing));

        var removed = reactionService.toggleAnswerHelpful(10L, 2L);
        assertFalse(removed.active());
        assertEquals(0, removed.count());
        verify(reactionRepository).delete(existing);
    }

    @Test
    void toggleSnippetLike_addsLikeAndNotifiesAuthor() {
        Snippet snippet = new Snippet();
        snippet.setId(5L);
        snippet.setTitle("Retry Helper");
        snippet.setAuthor(author);
        snippet.setLikes(3);
        when(snippetRepository.findById(5L)).thenReturn(Optional.of(snippet));
        when(userRepository.findById(2L)).thenReturn(Optional.of(voter));
        when(reactionRepository.findByUserIdAndTargetTypeAndTargetIdAndReactionType(2L, ContentType.SNIPPET, 5L, ReactionType.LIKE))
            .thenReturn(Optional.empty());

        var res = reactionService.toggleSnippetLike(5L, 2L);
        assertTrue(res.active());
        assertEquals(4, res.count());
        verify(notificationService).create(eq(author), eq(voter), eq(NotificationType.LIKE), anyString(), anyString(), eq("/snippets/5"));
    }
}
