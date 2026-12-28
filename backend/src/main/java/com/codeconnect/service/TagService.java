package com.codeconnect.service;

import com.codeconnect.entity.Tag;
import com.codeconnect.repository.TagRepository;
import com.codeconnect.util.TextUtils;
import java.util.HashSet;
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
}
