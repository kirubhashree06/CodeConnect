package com.codeconnect.service;

import com.codeconnect.dto.DiscoveryDtos;
import com.codeconnect.entity.KnowledgeArticle;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.repository.KnowledgeArticleRepository;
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
public class ArticleService {

    private final KnowledgeArticleRepository articleRepository;

    public ArticleService(KnowledgeArticleRepository articleRepository) {
        this.articleRepository = articleRepository;
    }

    @Transactional(readOnly = true)
    public Page<DiscoveryDtos.ArticleResponse> listArticles(String query, String category, Pageable pageable) {
        Specification<KnowledgeArticle> spec = (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                    cb.like(cb.lower(root.get("title")), pattern),
                    cb.like(cb.lower(root.get("summary")), pattern)
                ));
            }
            if (category != null && !category.isBlank()) {
                Join<Object, Object> catJoin = root.join("category");
                predicates.add(cb.equal(cb.lower(catJoin.get("name")), category.trim().toLowerCase()));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        return articleRepository.findAll(spec, pageable).map(this::toResponse);
    }

    @Transactional
    public DiscoveryDtos.ArticleResponse getArticleById(Long id) {
        KnowledgeArticle a = articleRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Article not found: " + id));
        a.setViews(a.getViews() + 1);
        return toResponse(articleRepository.save(a));
    }

    private DiscoveryDtos.ArticleResponse toResponse(KnowledgeArticle a) {
        return new DiscoveryDtos.ArticleResponse(
            a.getId(),
            a.getTitle(),
            a.getCategory() != null ? a.getCategory().getId() : null,
            a.getCategory() != null ? a.getCategory().getName() : null,
            a.getAuthor().getId(),
            a.getAuthor().getName(),
            a.getSummary(),
            a.getContent(),
            a.getReadTime(),
            a.getViews(),
            a.getCreatedAt(),
            a.getUpdatedAt()
        );
    }
}
