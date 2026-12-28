package com.codeconnect.controller;

import com.codeconnect.dto.CollaborationDtos;
import com.codeconnect.security.SecurityUtils;
import com.codeconnect.service.DashboardService;
import com.codeconnect.service.ReportService;
import com.codeconnect.util.PaginationUtils;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private static final Set<String> ALLOWED_ACTIVITY_SORT_FIELDS = Set.of(
        "createdAt", "action", "targetType"
    );

    private final DashboardService dashboardService;
    private final ReportService reportService;

    public AdminController(DashboardService dashboardService, ReportService reportService) {
        this.dashboardService = dashboardService;
        this.reportService = reportService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<CollaborationDtos.AdminDashboardResponse> getDashboard() {
        return ResponseEntity.ok(dashboardService.getAdminDashboard());
    }

    @GetMapping("/analytics")
    public ResponseEntity<CollaborationDtos.AdminAnalyticsResponse> getAnalytics() {
        return ResponseEntity.ok(dashboardService.getAdminAnalytics());
    }

    @GetMapping("/reports")
    public ResponseEntity<List<CollaborationDtos.ReportResponse>> getReports() {
        return ResponseEntity.ok(reportService.listAllReports());
    }

    @PatchMapping("/reports/{id}")
    public ResponseEntity<CollaborationDtos.ReportResponse> updateReport(
        @PathVariable Long id,
        @Valid @RequestBody CollaborationDtos.ReportUpdateRequest request
    ) {
        return ResponseEntity.ok(reportService.updateReport(id, request, SecurityUtils.getCurrentUserId()));
    }

    @GetMapping("/activity")
    public ResponseEntity<Page<CollaborationDtos.ActivityLogResponse>> getActivity(
        @RequestParam(required = false) Long userId,
        @RequestParam(required = false) String action,
        @RequestParam(required = false) String targetType,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant startDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant endDate,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(required = false) Integer size,
        @RequestParam(defaultValue = "25") int limit,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "desc") String sortDir
    ) {
        int effectiveSize = size != null ? size : limit;
        Pageable pageable = PaginationUtils.buildPageRequest(page, effectiveSize, sortBy, sortDir, ALLOWED_ACTIVITY_SORT_FIELDS);
        return ResponseEntity.ok(dashboardService.searchPlatformActivity(
            userId, action, targetType, startDate, endDate, pageable
        ));
    }
}
