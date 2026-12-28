package com.codeconnect.controller;

import com.codeconnect.dto.CollaborationDtos;
import com.codeconnect.security.SecurityUtils;
import com.codeconnect.service.DashboardService;
import com.codeconnect.service.ReportService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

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
    public ResponseEntity<List<CollaborationDtos.ActivityLogResponse>> getActivity(
        @RequestParam(defaultValue = "25") int limit
    ) {
        return ResponseEntity.ok(dashboardService.getPlatformActivity(limit));
    }
}
