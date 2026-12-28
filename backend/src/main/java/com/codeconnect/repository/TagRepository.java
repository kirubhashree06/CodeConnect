package com.codeconnect.repository;

import com.codeconnect.entity.Tag;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TagRepository extends JpaRepository<Tag, Long> {
    Optional<Tag> findByNameIgnoreCase(String name);
    Optional<Tag> findBySlugIgnoreCase(String slug);
}
