package com.codeconnect.service;

import com.codeconnect.dto.CollaborationDtos;
import com.codeconnect.entity.Discussion;
import com.codeconnect.entity.DiscussionReply;
import com.codeconnect.entity.User;
import com.codeconnect.enums.NotificationType;
import com.codeconnect.enums.UserRole;
import com.codeconnect.exception.BadRequestException;
import com.codeconnect.exception.ForbiddenException;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.mapper.DtoMapper;
import com.codeconnect.repository.DiscussionReplyRepository;
import com.codeconnect.repository.DiscussionRepository;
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
public class DiscussionService {

    private final DiscussionRepository discussionRepository;
    private final DiscussionReplyRepository replyRepository;
    private final UserRepository userRepository;
    private final TagService tagService;
    private final NotificationService notificationService;
    private final ActivityLogService activityLogService;

    public DiscussionService(
        DiscussionRepository discussionRepository,
        DiscussionReplyRepository replyRepository,
        UserRepository userRepository,
        TagService tagService,
        NotificationService notificationService,
        ActivityLogService activityLogService
    ) {
        this.discussionRepository = discussionRepository;
        this.replyRepository = replyRepository;
        this.userRepository = userRepository;
        this.tagService = tagService;
        this.notificationService = notificationService;
        this.activityLogService = activityLogService;
    }

    @Transactional(readOnly = true)
    public Page<CollaborationDtos.DiscussionResponse> listDiscussions(String channel, Pageable pageable) {
        return searchDiscussions(channel, null, null, pageable);
    }

    @Transactional(readOnly = true)
    public Page<CollaborationDtos.DiscussionResponse> searchDiscussions(
        String channel,
        String query,
        String tag,
        Pageable pageable
    ) {
        Specification<Discussion> spec = (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (channel != null && !channel.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("channel")), channel.trim().toLowerCase()));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                    cb.like(cb.lower(root.get("title")), pattern),
                    cb.like(cb.lower(root.get("content")), pattern)
                ));
            }
            if (tag != null && !tag.isBlank()) {
                Join<Object, Object> tagJoin = root.join("tags");
                predicates.add(cb.equal(cb.lower(tagJoin.get("name")), tag.trim().toLowerCase()));
                cq.distinct(true);
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        return discussionRepository.findAll(spec, pageable)
            .map(d -> DtoMapper.toDiscussionResponse(d, replyRepository.findByDiscussionIdOrderByCreatedAtAsc(d.getId())));
    }

    @Transactional
    public CollaborationDtos.DiscussionResponse getById(Long id) {
        Discussion d = findEntity(id);
        d.setViews(d.getViews() + 1);
        Discussion saved = discussionRepository.save(d);
        return DtoMapper.toDiscussionResponse(saved, replyRepository.findByDiscussionIdOrderByCreatedAtAsc(id));
    }

    @Transactional
    public CollaborationDtos.DiscussionResponse create(CollaborationDtos.DiscussionRequest request, Long authorId) {
        User author = userRepository.findById(authorId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + authorId));
        Discussion d = new Discussion();
        d.setTitle(request.title().trim());
        d.setChannel(request.channel().trim());
        d.setContent(request.content().trim());
        d.setAuthor(author);
        d.setTags(tagService.resolveTags(request.tags()));
        Discussion saved = discussionRepository.save(d);
        activityLogService.record(author, "DISCUSSION_CREATED", "DISCUSSION", saved.getId(), "Started discussion: " + saved.getTitle());
        return DtoMapper.toDiscussionResponse(saved, List.of());
    }

    @Transactional
    public CollaborationDtos.DiscussionResponse update(Long id, CollaborationDtos.DiscussionRequest request, Long currentUserId, UserRole currentRole) {
        Discussion d = findEntity(id);
        if (!d.getAuthor().getId().equals(currentUserId) && currentRole != UserRole.ADMIN) {
            throw new ForbiddenException("You can only edit your own discussions.");
        }
        d.setTitle(request.title().trim());
        d.setChannel(request.channel().trim());
        d.setContent(request.content().trim());
        if (request.tags() != null) {
            d.setTags(tagService.resolveTags(request.tags()));
        }
        return DtoMapper.toDiscussionResponse(discussionRepository.save(d), replyRepository.findByDiscussionIdOrderByCreatedAtAsc(id));
    }

    @Transactional
    public void delete(Long id, Long currentUserId, UserRole currentRole) {
        Discussion d = findEntity(id);
        if (!d.getAuthor().getId().equals(currentUserId) && currentRole != UserRole.ADMIN) {
            throw new ForbiddenException("You can only delete your own discussions.");
        }
        discussionRepository.delete(d);
    }

    @Transactional(readOnly = true)
    public List<CollaborationDtos.DiscussionReplyResponse> getReplies(Long discussionId) {
        findEntity(discussionId);
        return replyRepository.findByDiscussionIdOrderByCreatedAtAsc(discussionId).stream()
            .map(DtoMapper::toDiscussionReplyResponse)
            .toList();
    }

    @Transactional
    public CollaborationDtos.DiscussionReplyResponse addReply(Long discussionId, String content, Long authorId) {
        Discussion d = findEntity(discussionId);
        User author = userRepository.findById(authorId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + authorId));
        DiscussionReply reply = new DiscussionReply();
        reply.setDiscussion(d);
        reply.setAuthor(author);
        reply.setContent(content.trim());
        DiscussionReply saved = replyRepository.save(reply);

        notificationService.create(
            d.getAuthor(),
            author,
            NotificationType.TEAM,
            "New discussion reply",
            author.getName() + " replied to \"" + d.getTitle() + "\".",
            "/discussions"
        );
        return DtoMapper.toDiscussionReplyResponse(saved);
    }

    @Transactional
    public void deleteReply(Long discussionId, Long replyId, Long currentUserId, UserRole currentRole) {
        DiscussionReply reply = replyRepository.findById(replyId)
            .orElseThrow(() -> new ResourceNotFoundException("Discussion reply not found: " + replyId));
        if (!reply.getDiscussion().getId().equals(discussionId)) {
            throw new BadRequestException("Reply does not belong to the specified discussion.");
        }
        if (!reply.getAuthor().getId().equals(currentUserId) && currentRole != UserRole.ADMIN) {
            throw new ForbiddenException("You can only delete your own replies.");
        }
        replyRepository.delete(reply);
    }

    private Discussion findEntity(Long id) {
        return discussionRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Discussion not found: " + id));
    }
}
