package com.codeconnect.repository;

import com.codeconnect.entity.Report;
import com.codeconnect.enums.ReportStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReportRepository extends JpaRepository<Report, Long> {
    List<Report> findAllByOrderByCreatedAtDesc();
    List<Report> findByStatusOrderByCreatedAtDesc(ReportStatus status);
    long countByStatus(ReportStatus status);
    long countByStatusAndReporterTeamIgnoreCase(ReportStatus status, String team);
    List<Report> findByReporterTeamIgnoreCaseOrderByCreatedAtDesc(String team);
}
