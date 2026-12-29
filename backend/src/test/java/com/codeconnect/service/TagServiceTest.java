package com.codeconnect.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.codeconnect.dto.TagDtos;
import com.codeconnect.entity.Tag;
import com.codeconnect.exception.ConflictException;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.repository.TagRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class TagServiceTest {

    @Mock private TagRepository tagRepository;
    @InjectMocks private TagService tagService;

    @Test
    void createTag_duplicate_throwsConflict() {
        when(tagRepository.existsByNameIgnoreCase("java")).thenReturn(true);
        assertThrows(ConflictException.class, () -> tagService.createTag(new TagDtos.TagRequest("Java", "desc")));
        verify(tagRepository, never()).save(any());
    }

    @Test
    void createTag_valid_normalizesAndSaves() {
        when(tagRepository.existsByNameIgnoreCase("spring boot")).thenReturn(false);
        when(tagRepository.existsBySlugIgnoreCase("spring-boot")).thenReturn(false);
        when(tagRepository.save(any(Tag.class))).thenAnswer(inv -> {
            Tag t = inv.getArgument(0);
            t.setId(5L);
            return t;
        });

        var res = tagService.createTag(new TagDtos.TagRequest("  Spring Boot  ", "Java framework"));
        assertEquals(5L, res.id());
        assertEquals("spring boot", res.name());
        assertEquals("spring-boot", res.slug());
    }

    @Test
    void updateTag_missing_throwsNotFound() {
        when(tagRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> tagService.updateTag(99L, new TagDtos.TagRequest("go", null)));
    }

    @Test
    void listTags_returnsSortedTags() {
        Tag t = new Tag();
        t.setId(1L);
        t.setName("docker");
        t.setSlug("docker");
        when(tagRepository.findAllByOrderByNameAsc()).thenReturn(List.of(t));

        var list = tagService.listTags();
        assertEquals(1, list.size());
        assertEquals("docker", list.get(0).name());
    }
}
