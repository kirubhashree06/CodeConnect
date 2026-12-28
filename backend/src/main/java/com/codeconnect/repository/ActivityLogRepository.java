package com.codeconnect.repository;

import com.codeconnect.entity.ActivityLog;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    List<ActivityLog> findAllByOrderByCreatedAtDesc(Pageable pageable);
    List<ActivityLog> findByUserTeamIgnoreCaseOrderByCreatedAtDesc(String team, Pageable pageable);
}
