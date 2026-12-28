package com.codeconnect.repository;

import com.codeconnect.entity.Discussion;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DiscussionRepository extends JpaRepository<Discussion, Long> {
    Page<Discussion> findByChannelIgnoreCase(String channel, Pageable pageable);
    long countByAuthorTeamIgnoreCase(String team);
    List<Discussion> findByAuthorTeamIgnoreCaseOrderByCreatedAtDesc(String team);
}
