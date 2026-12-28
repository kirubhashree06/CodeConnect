package com.codeconnect.service;

import com.codeconnect.dto.SnippetDtos;
import com.codeconnect.entity.Category;
import com.codeconnect.entity.Comment;
import com.codeconnect.entity.Snippet;
import com.codeconnect.entity.User;
import com.codeconnect.enums.ContentType;
import com.codeconnect.enums.SnippetStatus;
import com.codeconnect.enums.UserRole;
import com.codeconnect.exception.ForbiddenException;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.mapper.DtoMapper;
import com.codeconnect.repository.CategoryRepository;
import com.codeconnect.repository.CommentRepository;
import com.codeconnect.repository.SnippetRepository;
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
public class SnippetService {

    private final SnippetRepository snippetRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final CommentRepository commentRepository;
    private final TagService tagService;
    private final ActivityLogService activityLogService;

    public SnippetService(
        SnippetRepository snippetRepository,
        CategoryRepository categoryRepository,
        UserRepository userRepository,
        CommentRepository commentRepository,
        TagService tagService,
        ActivityLogService activityLogService
    ) {
        this.snippetRepository = snippetRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.commentRepository = commentRepository;
        this.tagService = tagService;
        this.activityLogService = activityLogService;
    }

    @Transactional(readOnly = true)
    public Page<SnippetDtos.SnippetResponse> searchSnippets(
        String query,
        String language,
        String category,
        String tag,
        SnippetStatus status,
        Long currentUserId,
        UserRole currentRole,
        Pageable pageable
    ) {
        Specification<Snippet> spec = (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                    cb.like(cb.lower(root.get("title")), pattern),
                    cb.like(cb.lower(root.get("description")), pattern),
                    cb.like(cb.lower(root.get("language")), pattern)
                ));
            }
            if (language != null && !language.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("language")), language.trim().toLowerCase()));
            }
            if (category != null && !category.isBlank()) {
                Join<Object, Object> catJoin = root.join("category");
                predicates.add(cb.equal(cb.lower(catJoin.get("name")), category.trim().toLowerCase()));
            }
            if (tag != null && !tag.isBlank()) {
                Join<Object, Object> tagJoin = root.join("tags");
                predicates.add(cb.equal(cb.lower(tagJoin.get("name")), tag.trim().toLowerCase()));
                cq.distinct(true);
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
                if (status == SnippetStatus.DRAFT && currentRole != UserRole.ADMIN) {
                    predicates.add(cb.equal(root.get("author").get("id"), currentUserId));
                }
            } else if (currentRole != UserRole.ADMIN) {
                predicates.add(cb.or(
                    cb.equal(root.get("status"), SnippetStatus.PUBLISHED),
                    cb.equal(root.get("author").get("id"), currentUserId)
                ));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        return snippetRepository.findAll(spec, pageable).map(this::toResponseWithComments);
    }

    @Transactional
    public SnippetDtos.SnippetResponse getSnippetById(Long id, Long currentUserId, UserRole currentRole) {
        Snippet s = findEntityById(id);
        if (s.getStatus() == SnippetStatus.DRAFT
            && !s.getAuthor().getId().equals(currentUserId)
            && currentRole != UserRole.ADMIN) {
            throw new ForbiddenException("You do not have permission to view this draft snippet.");
        }
        s.setViews(s.getViews() + 1);
        return toResponseWithComments(snippetRepository.save(s));
    }

    @Transactional
    public SnippetDtos.SnippetResponse createSnippet(SnippetDtos.SnippetRequest request, Long authorId) {
        User author = userRepository.findById(authorId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + authorId));

        Snippet s = new Snippet();
        s.setTitle(request.title().trim());
        s.setLanguage(request.language().trim());
        s.setCategory(resolveCategory(request.categoryId(), request.category()));
        s.setAuthor(author);
        s.setDescription(request.description().trim());
        s.setExplanation(request.explanation());
        s.setCode(request.code());
        s.setSampleInput(request.sampleInput());
        s.setSampleOutput(request.sampleOutput());
        s.setTags(tagService.resolveTags(request.tags()));
        s.setStatus(request.status() != null ? request.status() : SnippetStatus.PUBLISHED);

        Snippet saved = snippetRepository.save(s);
        activityLogService.record(author, "SNIPPET_CREATED", "SNIPPET", saved.getId(), "Created snippet: " + saved.getTitle());
        return DtoMapper.toSnippetResponse(saved, List.of());
    }

    @Transactional
    public SnippetDtos.SnippetResponse updateSnippet(Long id, SnippetDtos.SnippetRequest request, Long currentUserId, UserRole currentRole) {
        Snippet s = findEntityById(id);
        enforceOwnerOrAdmin(s.getAuthor().getId(), currentUserId, currentRole);

        s.setTitle(request.title().trim());
        s.setLanguage(request.language().trim());
        if (request.categoryId() != null || (request.category() != null && !request.category().isBlank())) {
            s.setCategory(resolveCategory(request.categoryId(), request.category()));
        }
        s.setDescription(request.description().trim());
        s.setExplanation(request.explanation());
        s.setCode(request.code());
        s.setSampleInput(request.sampleInput());
        s.setSampleOutput(request.sampleOutput());
        if (request.tags() != null) {
            s.setTags(tagService.resolveTags(request.tags()));
        }
        if (request.status() != null) {
            s.setStatus(request.status());
        }

        Snippet saved = snippetRepository.save(s);
        User actor = userRepository.findById(currentUserId).orElse(s.getAuthor());
        activityLogService.record(actor, "SNIPPET_UPDATED", "SNIPPET", saved.getId(), "Updated snippet: " + saved.getTitle());
        return toResponseWithComments(saved);
    }

    @Transactional
    public void deleteSnippet(Long id, Long currentUserId, UserRole currentRole) {
        Snippet s = findEntityById(id);
        enforceOwnerOrAdmin(s.getAuthor().getId(), currentUserId, currentRole);
        commentRepository.deleteByTargetTypeAndTargetId(ContentType.SNIPPET, id);
        snippetRepository.delete(s);
        User actor = userRepository.findById(currentUserId).orElse(s.getAuthor());
        activityLogService.record(actor, "SNIPPET_DELETED", "SNIPPET", id, "Deleted snippet: " + s.getTitle());
    }

    public Snippet findEntityById(Long id) {
        return snippetRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Snippet not found: " + id));
    }

    private Category resolveCategory(Long categoryId, String categoryName) {
        if (categoryId != null) {
            return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + categoryId));
        }
        if (categoryName != null && !categoryName.isBlank()) {
            return categoryRepository.findByNameIgnoreCase(categoryName.trim()).orElse(null);
        }
        return null;
    }

    private SnippetDtos.SnippetResponse toResponseWithComments(Snippet s) {
        List<Comment> comments = commentRepository.findByTargetTypeAndTargetIdOrderByCreatedAtAsc(ContentType.SNIPPET, s.getId());
        return DtoMapper.toSnippetResponse(s, comments);
    }

    private void enforceOwnerOrAdmin(Long ownerId, Long currentUserId, UserRole currentRole) {
        if (!ownerId.equals(currentUserId) && currentRole != UserRole.ADMIN) {
            throw new ForbiddenException("You can only modify your own snippets.");
        }
    }
}
