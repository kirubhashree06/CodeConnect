package com.codeconnect.repository;

import com.codeconnect.entity.Discussion;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DiscussionRepository extends JpaRepository<Discussion, Long>, JpaSpecificationExecutor<Discussion> {
    Page<Discussion> findByChannelIgnoreCase(String channel, Pageable pageable);
    long countByAuthorTeamIgnoreCase(String team);
    List<Discussion> findByAuthorTeamIgnoreCaseOrderByCreatedAtDesc(String team);

    @Query("SELECT d FROM Discussion d WHERE LOWER(d.title) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(d.content) LIKE LOWER(CONCAT('%', :q, '%')) ORDER BY d.createdAt DESC")
    Page<Discussion> searchByKeyword(@Param("q") String q, Pageable pageable);
}
