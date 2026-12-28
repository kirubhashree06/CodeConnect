package com.codeconnect.controller;

import com.codeconnect.dto.AuthDtos;
import com.codeconnect.dto.CollaborationDtos;
import com.codeconnect.security.SecurityUtils;
import com.codeconnect.service.DashboardService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/leader")
@PreAuthorize("hasRole('TEAM_LEADER')")
public class LeaderController {

    private final DashboardService dashboardService;

    public LeaderController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<CollaborationDtos.LeaderDashboardResponse> getDashboard() {
        return ResponseEntity.ok(dashboardService.getLeaderDashboard(SecurityUtils.getCurrentUserId()));
    }

    @GetMapping("/team-members")
    public ResponseEntity<List<AuthDtos.UserResponse>> getTeamMembers() {
        return ResponseEntity.ok(dashboardService.getTeamMembers(SecurityUtils.getCurrentUserId()));
    }

    @GetMapping("/contributions")
    public ResponseEntity<List<CollaborationDtos.MemberContributionResponse>> getContributions() {
        return ResponseEntity.ok(dashboardService.getTeamContributions(SecurityUtils.getCurrentUserId()));
    }

    @GetMapping("/analytics")
    public ResponseEntity<CollaborationDtos.LeaderAnalyticsResponse> getAnalytics() {
        return ResponseEntity.ok(dashboardService.getLeaderAnalytics(SecurityUtils.getCurrentUserId()));
    }

    @GetMapping("/review-queue")
    public ResponseEntity<List<CollaborationDtos.ReportResponse>> getReviewQueue() {
        return ResponseEntity.ok(dashboardService.getLeaderReviewQueue(SecurityUtils.getCurrentUserId()));
    }
}
