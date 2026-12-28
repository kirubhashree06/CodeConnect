package com.codeconnect.service;

import com.codeconnect.entity.Answer;
import com.codeconnect.entity.Discussion;
import com.codeconnect.entity.Question;
import com.codeconnect.entity.Snippet;
import com.codeconnect.entity.User;
import com.codeconnect.entity.UserReaction;
import com.codeconnect.enums.ContentType;
import com.codeconnect.enums.NotificationType;
import com.codeconnect.enums.ReactionType;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.repository.*;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReactionService {

    public record ReactionToggleResponse(boolean active, int count) {}

    private final UserReactionRepository reactionRepository;
    private final UserRepository userRepository;
    private final SnippetRepository snippetRepository;
    private final QuestionRepository questionRepository;
    private final AnswerRepository answerRepository;
    private final DiscussionRepository discussionRepository;
    private final NotificationService notificationService;

    public ReactionService(
        UserReactionRepository reactionRepository,
        UserRepository userRepository,
        SnippetRepository snippetRepository,
        QuestionRepository questionRepository,
        AnswerRepository answerRepository,
        DiscussionRepository discussionRepository,
        NotificationService notificationService
    ) {
        this.reactionRepository = reactionRepository;
        this.userRepository = userRepository;
        this.snippetRepository = snippetRepository;
        this.questionRepository = questionRepository;
        this.answerRepository = answerRepository;
        this.discussionRepository = discussionRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public ReactionToggleResponse toggleSnippetLike(Long snippetId, Long userId) {
        Snippet s = snippetRepository.findById(snippetId)
            .orElseThrow(() -> new ResourceNotFoundException("Snippet not found: " + snippetId));
        User actor = getUser(userId);
        boolean active = toggleReaction(actor, ContentType.SNIPPET, snippetId, ReactionType.LIKE);
        int updated = Math.max(0, s.getLikes() + (active ? 1 : -1));
        s.setLikes(updated);
        snippetRepository.save(s);
        if (active) {
            notificationService.create(
                s.getAuthor(), actor, NotificationType.LIKE,
                "Snippet liked", actor.getName() + " liked your snippet \"" + s.getTitle() + "\".",
                "/snippets/" + snippetId
            );
        }
        return new ReactionToggleResponse(active, updated);
    }

    @Transactional
    public ReactionToggleResponse toggleQuestionLike(Long questionId, Long userId) {
        Question q = questionRepository.findById(questionId)
            .orElseThrow(() -> new ResourceNotFoundException("Question not found: " + questionId));
        User actor = getUser(userId);
        boolean active = toggleReaction(actor, ContentType.QUESTION, questionId, ReactionType.LIKE);
        int updated = Math.max(0, q.getLikes() + (active ? 1 : -1));
        q.setLikes(updated);
        questionRepository.save(q);
        if (active) {
            notificationService.create(
                q.getAuthor(), actor, NotificationType.LIKE,
                "Question liked", actor.getName() + " liked your question \"" + q.getTitle() + "\".",
                "/questions/" + questionId
            );
        }
        return new ReactionToggleResponse(active, updated);
    }

    @Transactional
    public ReactionToggleResponse toggleDiscussionLike(Long discussionId, Long userId) {
        Discussion d = discussionRepository.findById(discussionId)
            .orElseThrow(() -> new ResourceNotFoundException("Discussion not found: " + discussionId));
        User actor = getUser(userId);
        boolean active = toggleReaction(actor, ContentType.DISCUSSION, discussionId, ReactionType.LIKE);
        int updated = Math.max(0, d.getLikes() + (active ? 1 : -1));
        d.setLikes(updated);
        discussionRepository.save(d);
        if (active) {
            notificationService.create(
                d.getAuthor(), actor, NotificationType.LIKE,
                "Discussion liked", actor.getName() + " liked your discussion \"" + d.getTitle() + "\".",
                "/discussions"
            );
        }
        return new ReactionToggleResponse(active, updated);
    }

    @Transactional
    public ReactionToggleResponse toggleAnswerHelpful(Long answerId, Long userId) {
        Answer a = answerRepository.findById(answerId)
            .orElseThrow(() -> new ResourceNotFoundException("Answer not found: " + answerId));
        User actor = getUser(userId);
        boolean active = toggleReaction(actor, ContentType.ANSWER, answerId, ReactionType.HELPFUL);
        int updated = Math.max(0, a.getHelpfulVotes() + (active ? 1 : -1));
        a.setHelpfulVotes(updated);
        answerRepository.save(a);
        return new ReactionToggleResponse(active, updated);
    }

    private boolean toggleReaction(User user, ContentType targetType, Long targetId, ReactionType reactionType) {
        Optional<UserReaction> existing = reactionRepository
            .findByUserIdAndTargetTypeAndTargetIdAndReactionType(user.getId(), targetType, targetId, reactionType);
        if (existing.isPresent()) {
            reactionRepository.delete(existing.get());
            return false;
        }
        UserReaction r = new UserReaction();
        r.setUser(user);
        r.setTargetType(targetType);
        r.setTargetId(targetId);
        r.setReactionType(reactionType);
        reactionRepository.save(r);
        return true;
    }

    private User getUser(Long userId) {
        return userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
    }
}
