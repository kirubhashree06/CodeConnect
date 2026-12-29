package com.codeconnect.service;

import com.codeconnect.dto.CollaborationDtos;
import com.codeconnect.entity.Category;
import com.codeconnect.enums.CategoryType;
import com.codeconnect.exception.ConflictException;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.mapper.DtoMapper;
import com.codeconnect.repository.CategoryRepository;
import com.codeconnect.repository.SnippetRepository;
import com.codeconnect.util.TextUtils;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final SnippetRepository snippetRepository;

    public CategoryService(CategoryRepository categoryRepository, SnippetRepository snippetRepository) {
        this.categoryRepository = categoryRepository;
        this.snippetRepository = snippetRepository;
    }

    @Transactional(readOnly = true)
    public List<CollaborationDtos.CategoryResponse> listCategories() {
        Map<Long, Long> counts = new HashMap<>();
        for (Object[] row : snippetRepository.countGroupedByCategory()) {
            if (row[0] instanceof Number id && row[1] instanceof Number cnt) {
                counts.put(id.longValue(), cnt.longValue());
            }
        }
        return categoryRepository.findAll().stream()
            .map(c -> DtoMapper.toCategoryResponse(c, counts.getOrDefault(c.getId(), 0L)))
            .toList();
    }

    @Transactional
    public CollaborationDtos.CategoryResponse createCategory(CollaborationDtos.CategoryRequest request) {
        String name = request.name().trim();
        String slug = TextUtils.toSlug(name);
        if (categoryRepository.existsByNameIgnoreCase(name) || categoryRepository.existsBySlugIgnoreCase(slug)) {
            throw new ConflictException("Category '" + name + "' already exists.");
        }
        Category c = new Category();
        c.setName(name);
        c.setSlug(slug);
        c.setDescription(request.description());
        c.setType(request.type() != null ? request.type() : CategoryType.SNIPPET);
        c.setColorHex(request.colorHex() != null && !request.colorHex().isBlank() ? request.colorHex() : "#3B82F6");
        return DtoMapper.toCategoryResponse(categoryRepository.save(c), 0L);
    }

    @Transactional
    public CollaborationDtos.CategoryResponse updateCategory(Long id, CollaborationDtos.CategoryRequest request) {
        Category c = categoryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));
        String name = request.name().trim();
        String slug = TextUtils.toSlug(name);
        if (!c.getName().equalsIgnoreCase(name) && categoryRepository.existsByNameIgnoreCase(name)) {
            throw new ConflictException("Category '" + name + "' already exists.");
        }
        c.setName(name);
        c.setSlug(slug);
        if (request.description() != null) c.setDescription(request.description());
        if (request.type() != null) c.setType(request.type());
        if (request.colorHex() != null && !request.colorHex().isBlank()) c.setColorHex(request.colorHex());
        Category saved = categoryRepository.save(c);
        return DtoMapper.toCategoryResponse(saved, snippetRepository.countByCategoryId(saved.getId()));
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category c = categoryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));
        categoryRepository.delete(c);
    }
}
