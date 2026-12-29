package com.codeconnect.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.codeconnect.entity.Category;
import com.codeconnect.repository.CategoryRepository;
import com.codeconnect.repository.SnippetRepository;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {

    @Mock private CategoryRepository categoryRepository;
    @Mock private SnippetRepository snippetRepository;

    @InjectMocks private CategoryService categoryService;

    @Test
    void listCategories_usesSingleGroupedQueryInsteadOfPerCategoryCounts() {
        Category c1 = new Category();
        c1.setId(1L);
        c1.setName("Backend");
        c1.setSlug("backend");
        Category c2 = new Category();
        c2.setId(2L);
        c2.setName("Frontend");
        c2.setSlug("frontend");

        when(categoryRepository.findAll()).thenReturn(List.of(c1, c2));
        when(snippetRepository.countGroupedByCategory()).thenReturn(List.<Object[]>of(new Object[]{1L, 5L}));

        var result = categoryService.listCategories();

        assertEquals(2, result.size());
        assertEquals(5L, result.get(0).itemCount());
        assertEquals(0L, result.get(1).itemCount());
        verify(snippetRepository, times(1)).countGroupedByCategory();
        verify(snippetRepository, never()).countByCategoryId(anyLong());
    }
}
