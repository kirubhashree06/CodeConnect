package com.codeconnect.service;

import com.codeconnect.dto.CollaborationDtos;
import com.codeconnect.entity.Report;
import com.codeconnect.entity.User;
import com.codeconnect.enums.ReportStatus;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.mapper.DtoMapper;
import com.codeconnect.repository.ReportRepository;
import com.codeconnect.repository.UserRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReportService {

    private final ReportRepository reportRepository;
    private final UserRepository userRepository;
    private final ActivityLogService activityLogService;

    public ReportService(
        ReportRepository reportRepository,
        UserRepository userRepository,
        ActivityLogService activityLogService
    ) {
        this.reportRepository = reportRepository;
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
    }

    @Transactional
    public CollaborationDtos.ReportResponse createReport(CollaborationDtos.ReportRequest request, Long reporterId) {
        User reporter = userRepository.findById(reporterId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + reporterId));
        Report r = new Report();
        r.setContentType(request.contentType());
        r.setContentId(request.contentId());
        r.setContentTitle(request.contentTitle().trim());
        r.setReporter(reporter);
        r.setReason(request.reason().trim());
        r.setStatus(ReportStatus.PENDING);
        Report saved = reportRepository.save(r);
        activityLogService.record(reporter, "REPORT_CREATED", "REPORT", saved.getId(), "Reported " + saved.getContentType() + " #" + saved.getContentId());
        return DtoMapper.toReportResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<CollaborationDtos.ReportResponse> listAllReports() {
        return reportRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(DtoMapper::toReportResponse)
            .toList();
    }

    @Transactional
    public CollaborationDtos.ReportResponse updateReport(Long id, CollaborationDtos.ReportUpdateRequest request, Long reviewerId) {
        Report r = reportRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Report not found: " + id));
        User reviewer = userRepository.findById(reviewerId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + reviewerId));
        r.setStatus(request.status());
        r.setReviewer(reviewer);
        if (request.notes() != null) {
            r.setNotes(request.notes().trim());
        }
        Report saved = reportRepository.save(r);
        activityLogService.record(reviewer, "REPORT_UPDATED", "REPORT", saved.getId(), "Updated report status to " + saved.getStatus());
        return DtoMapper.toReportResponse(saved);
    }
}
