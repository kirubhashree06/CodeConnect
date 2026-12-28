package com.codeconnect.service;

import com.codeconnect.dto.QuestionDtos;
import com.codeconnect.entity.Answer;
import com.codeconnect.entity.Comment;
import com.codeconnect.entity.Question;
import com.codeconnect.entity.User;
import com.codeconnect.enums.ContentType;
import com.codeconnect.enums.NotificationType;
import com.codeconnect.enums.QuestionStatus;
import com.codeconnect.enums.UserRole;
import com.codeconnect.exception.BadRequestException;
import com.codeconnect.exception.ForbiddenException;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.mapper.DtoMapper;
import com.codeconnect.repository.AnswerRepository;
import com.codeconnect.repository.CommentRepository;
import com.codeconnect.repository.QuestionRepository;
import com.codeconnect.repository.UserRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final AnswerRepository answerRepository;
    private final CommentRepository commentRepository;
    private final UserRepository userRepository;
    private final TagService tagService;
    private final NotificationService notificationService;
    private final ActivityLogService activityLogService;

    public QuestionService(
        QuestionRepository questionRepository,
        AnswerRepository answerRepository,
        CommentRepository commentRepository,
        UserRepository userRepository,
        TagService tagService,
        NotificationService notificationService,
        ActivityLogService activityLogService
    ) {
        this.questionRepository = questionRepository;
        this.answerRepository = answerRepository;
        this.commentRepository = commentRepository;
        this.userRepository = userRepository;
        this.tagService = tagService;
        this.notificationService = notificationService;
        this.activityLogService = activityLogService;
    }

    @Transactional(readOnly = true)
    public Page<QuestionDtos.QuestionResponse> listQuestions(
        String query,
        String technology,
        String tag,
        QuestionStatus status,
        Pageable pageable
    ) {
        Specification<Question> spec = (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                    cb.like(cb.lower(root.get("title")), pattern),
                    cb.like(cb.lower(root.get("description")), pattern),
                    cb.like(cb.lower(root.get("errorMessage")), pattern)
                ));
            }
            if (technology != null && !technology.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("technology")), technology.trim().toLowerCase()));
            }
            if (tag != null && !tag.isBlank()) {
                Join<Object, Object> tagJoin = root.join("tags");
                predicates.add(cb.equal(cb.lower(tagJoin.get("name")), tag.trim().toLowerCase()));
                cq.distinct(true);
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        return questionRepository.findAll(spec, pageable).map(this::toResponse);
    }

    @Transactional
    public QuestionDtos.QuestionResponse getQuestionById(Long id) {
        Question q = findQuestionEntity(id);
        q.setViews(q.getViews() + 1);
        return toResponse(questionRepository.save(q));
    }

    @Transactional
    public QuestionDtos.QuestionResponse createQuestion(QuestionDtos.QuestionRequest request, Long authorId) {
        User author = userRepository.findById(authorId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + authorId));
        Question q = new Question();
        q.setTitle(request.title().trim());
        q.setDescription(request.description().trim());
        q.setTechnology(request.technology().trim());
        q.setErrorMessage(request.errorMessage());
        q.setCodeExample(request.codeExample());
        q.setCodeLanguage(request.codeLanguage());
        q.setAuthor(author);
        q.setTags(tagService.resolveTags(request.tags()));
        q.setStatus(QuestionStatus.OPEN);

        Question saved = questionRepository.save(q);
        activityLogService.record(author, "QUESTION_CREATED", "QUESTION", saved.getId(), "Asked question: " + saved.getTitle());
        return DtoMapper.toQuestionResponse(saved, 0, List.of());
    }

    @Transactional
    public QuestionDtos.QuestionResponse updateQuestion(Long id, QuestionDtos.QuestionRequest request, Long currentUserId, UserRole currentRole) {
        Question q = findQuestionEntity(id);
        enforceOwnerOrAdmin(q.getAuthor().getId(), currentUserId, currentRole);

        q.setTitle(request.title().trim());
        q.setDescription(request.description().trim());
        q.setTechnology(request.technology().trim());
        q.setErrorMessage(request.errorMessage());
        q.setCodeExample(request.codeExample());
        q.setCodeLanguage(request.codeLanguage());
        if (request.tags() != null) {
            q.setTags(tagService.resolveTags(request.tags()));
        }
        return toResponse(questionRepository.save(q));
    }

    @Transactional
    public void deleteQuestion(Long id, Long currentUserId, UserRole currentRole) {
        Question q = findQuestionEntity(id);
        enforceOwnerOrAdmin(q.getAuthor().getId(), currentUserId, currentRole);
        commentRepository.deleteByTargetTypeAndTargetId(ContentType.QUESTION, id);
        questionRepository.delete(q);
        User actor = userRepository.findById(currentUserId).orElse(q.getAuthor());
        activityLogService.record(actor, "QUESTION_DELETED", "QUESTION", id, "Deleted question: " + q.getTitle());
    }

    @Transactional(readOnly = true)
    public List<QuestionDtos.AnswerResponse> getAnswers(Long questionId) {
        findQuestionEntity(questionId);
        return answerRepository.findByQuestionIdOrderByAcceptedDescHelpfulVotesDescCreatedAtAsc(questionId).stream()
            .map(a -> DtoMapper.toAnswerResponse(
                a,
                commentRepository.findByTargetTypeAndTargetIdOrderByCreatedAtAsc(ContentType.ANSWER, a.getId())
            ))
            .toList();
    }

    @Transactional
    public QuestionDtos.AnswerResponse addAnswer(Long questionId, QuestionDtos.AnswerRequest request, Long authorId) {
        Question q = findQuestionEntity(questionId);
        User author = userRepository.findById(authorId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + authorId));

        Answer a = new Answer();
        a.setQuestion(q);
        a.setAuthor(author);
        a.setContent(request.content().trim());
        a.setCode(request.code());
        a.setLanguage(request.language());
        Answer saved = answerRepository.save(a);

        if (q.getStatus() == QuestionStatus.OPEN) {
            q.setStatus(QuestionStatus.ANSWERED);
            questionRepository.save(q);
        }

        notificationService.create(
            q.getAuthor(),
            author,
            NotificationType.ANSWER,
            "New answer posted",
            author.getName() + " answered your question \"" + q.getTitle() + "\".",
            "/questions/" + q.getId()
        );
        activityLogService.record(author, "ANSWER_CREATED", "ANSWER", saved.getId(), "Answered question #" + q.getId());
        return DtoMapper.toAnswerResponse(saved, List.of());
    }

    @Transactional
    public QuestionDtos.AnswerResponse updateAnswer(Long answerId, QuestionDtos.AnswerRequest request, Long currentUserId, UserRole currentRole) {
        Answer a = findAnswerEntity(answerId);
        enforceOwnerOrAdmin(a.getAuthor().getId(), currentUserId, currentRole);
        a.setContent(request.content().trim());
        a.setCode(request.code());
        a.setLanguage(request.language());
        Answer saved = answerRepository.save(a);
        return DtoMapper.toAnswerResponse(
            saved,
            commentRepository.findByTargetTypeAndTargetIdOrderByCreatedAtAsc(ContentType.ANSWER, saved.getId())
        );
    }

    @Transactional
    public void deleteAnswer(Long answerId, Long currentUserId, UserRole currentRole) {
        Answer a = findAnswerEntity(answerId);
        enforceOwnerOrAdmin(a.getAuthor().getId(), currentUserId, currentRole);
        Question q = a.getQuestion();
        commentRepository.deleteByTargetTypeAndTargetId(ContentType.ANSWER, answerId);
        answerRepository.delete(a);
        if (q != null && q.getStatus() == QuestionStatus.ANSWERED && answerRepository.countByQuestionId(q.getId()) == 0) {
            q.setStatus(QuestionStatus.OPEN);
            questionRepository.save(q);
        }
    }

    @Transactional
    public QuestionDtos.AnswerResponse acceptAnswer(Long questionId, Long answerId, Long currentUserId, UserRole currentRole) {
        Question q = findQuestionEntity(questionId);
        if (!q.getAuthor().getId().equals(currentUserId) && currentRole != UserRole.ADMIN) {
            throw new ForbiddenException("Only the question author or an admin can accept an answer.");
        }
        Answer target = findAnswerEntity(answerId);
        if (!target.getQuestion().getId().equals(questionId)) {
            throw new BadRequestException("Answer does not belong to the specified question.");
        }
        List<Answer> all = answerRepository.findByQuestionIdOrderByAcceptedDescHelpfulVotesDescCreatedAtAsc(questionId);
        for (Answer a : all) {
            a.setAccepted(a.getId().equals(answerId));
        }
        answerRepository.saveAll(all);
        q.setStatus(QuestionStatus.ANSWERED);
        questionRepository.save(q);

        User actor = userRepository.findById(currentUserId).orElse(q.getAuthor());
        notificationService.create(
            target.getAuthor(),
            actor,
            NotificationType.ANSWER,
            "Answer accepted",
            "Your answer on \"" + q.getTitle() + "\" was marked as accepted.",
            "/questions/" + questionId
        );
        return DtoMapper.toAnswerResponse(
            target,
            commentRepository.findByTargetTypeAndTargetIdOrderByCreatedAtAsc(ContentType.ANSWER, target.getId())
        );
    }

    @Transactional
    public QuestionDtos.AnswerResponse upvoteHelpful(Long answerId) {
        Answer a = findAnswerEntity(answerId);
        a.setHelpfulVotes(a.getHelpfulVotes() + 1);
        Answer saved = answerRepository.save(a);
        return DtoMapper.toAnswerResponse(
            saved,
            commentRepository.findByTargetTypeAndTargetIdOrderByCreatedAtAsc(ContentType.ANSWER, saved.getId())
        );
    }

    public Question findQuestionEntity(Long id) {
        return questionRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Question not found: " + id));
    }

    private Answer findAnswerEntity(Long id) {
        return answerRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Answer not found: " + id));
    }

    private QuestionDtos.QuestionResponse toResponse(Question q) {
        int answerCount = (int) answerRepository.countByQuestionId(q.getId());
        List<Comment> comments = commentRepository.findByTargetTypeAndTargetIdOrderByCreatedAtAsc(ContentType.QUESTION, q.getId());
        return DtoMapper.toQuestionResponse(q, answerCount, comments);
    }

    private void enforceOwnerOrAdmin(Long ownerId, Long currentUserId, UserRole currentRole) {
        if (!ownerId.equals(currentUserId) && currentRole != UserRole.ADMIN) {
            throw new ForbiddenException("You can only modify your own content.");
        }
    }
}
