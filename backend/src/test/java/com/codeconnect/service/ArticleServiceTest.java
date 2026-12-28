package com.codeconnect.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.codeconnect.entity.KnowledgeArticle;
import com.codeconnect.entity.User;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.repository.KnowledgeArticleRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ArticleServiceTest {

    @Mock
    private KnowledgeArticleRepository articleRepository;

    @InjectMocks
    private ArticleService articleService;

    @Test
    void getArticleById_incrementsViews() {
        User author = new User();
        author.setId(1L);
        author.setName("Lead");

        KnowledgeArticle article = new KnowledgeArticle();
        article.setId(7L);
        article.setTitle("Migration Handbook");
        article.setSummary("Zero-downtime guide");
        article.setAuthor(author);
        article.setViews(10);

        when(articleRepository.findById(7L)).thenReturn(Optional.of(article));
        when(articleRepository.save(article)).thenReturn(article);

        var res = articleService.getArticleById(7L);
        assertEquals(11, res.views());
        assertEquals("Migration Handbook", res.title());
    }

    @Test
    void getArticleById_notFound_throwsResourceNotFound() {
        when(articleRepository.findById(404L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> articleService.getArticleById(404L));
    }
}
