package com.codeconnect.repository;

import com.codeconnect.entity.Comment;
import com.codeconnect.enums.ContentType;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByTargetTypeAndTargetIdOrderByCreatedAtAsc(ContentType targetType, Long targetId);
    void deleteByTargetTypeAndTargetId(ContentType targetType, Long targetId);
}
