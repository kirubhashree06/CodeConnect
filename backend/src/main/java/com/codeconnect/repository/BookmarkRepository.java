package com.codeconnect.repository;

import com.codeconnect.entity.Bookmark;
import com.codeconnect.enums.ContentType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookmarkRepository extends JpaRepository<Bookmark, Long> {
    List<Bookmark> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Bookmark> findByUserIdAndTargetTypeAndTargetId(Long userId, ContentType targetType, Long targetId);
    long countByUserId(Long userId);
}
