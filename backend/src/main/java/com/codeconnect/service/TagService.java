package com.codeconnect.service;

import com.codeconnect.dto.TagDtos;
import com.codeconnect.entity.Tag;
import com.codeconnect.exception.ConflictException;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.repository.TagRepository;
import com.codeconnect.util.TextUtils;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TagService {

    private final TagRepository tagRepository;

    public TagService(TagRepository tagRepository) {
        this.tagRepository = tagRepository;
    }

    @Transactional
    public Set<Tag> resolveTags(Set<String> rawTags) {
        Set<Tag> result = new HashSet<>();
        if (rawTags == null || rawTags.isEmpty()) {
            return result;
        }
        for (String raw : rawTags) {
            if (raw == null || raw.isBlank()) {
                continue;
            }
            String cleanName = raw.trim().toLowerCase();
            String slug = TextUtils.toSlug(cleanName);
            Tag tag = tagRepository.findBySlugIgnoreCase(slug)
                .orElseGet(() -> {
                    Tag created = new Tag();
                    created.setName(cleanName);
                    created.setSlug(slug);
                    return tagRepository.save(created);
                });
            result.add(tag);
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<TagDtos.TagResponse> listTags() {
        return tagRepository.findAllByOrderByNameAsc().stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional
    public TagDtos.TagResponse createTag(TagDtos.TagRequest request) {
        String name = request.name().trim().toLowerCase();
        String slug = TextUtils.toSlug(name);
        if (tagRepository.existsByNameIgnoreCase(name) || tagRepository.existsBySlugIgnoreCase(slug)) {
            throw new ConflictException("Tag '" + name + "' already exists.");
        }
        Tag tag = new Tag();
        tag.setName(name);
        tag.setSlug(slug);
        tag.setDescription(request.description());
        return toResponse(tagRepository.save(tag));
    }

    @Transactional
    public TagDtos.TagResponse updateTag(Long id, TagDtos.TagRequest request) {
        Tag tag = tagRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Tag not found: " + id));
        String name = request.name().trim().toLowerCase();
        String slug = TextUtils.toSlug(name);
        if (!tag.getName().equalsIgnoreCase(name) && tagRepository.existsByNameIgnoreCase(name)) {
            throw new ConflictException("Tag '" + name + "' already exists.");
        }
        tag.setName(name);
        tag.setSlug(slug);
        if (request.description() != null) {
            tag.setDescription(request.description());
        }
        return toResponse(tagRepository.save(tag));
    }

    @Transactional
    public void deleteTag(Long id) {
        Tag tag = tagRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Tag not found: " + id));
        tagRepository.delete(tag);
    }

    private TagDtos.TagResponse toResponse(Tag tag) {
        return new TagDtos.TagResponse(tag.getId(), tag.getName(), tag.getSlug(), tag.getDescription(), tag.getCreatedAt());
    }
}
