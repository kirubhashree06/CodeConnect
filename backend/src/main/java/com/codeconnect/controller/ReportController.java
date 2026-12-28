package com.codeconnect.controller;

import com.codeconnect.dto.CollaborationDtos;
import com.codeconnect.security.SecurityUtils;
import com.codeconnect.service.ReportService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @PostMapping
    public ResponseEntity<CollaborationDtos.ReportResponse> createReport(
        @Valid @RequestBody CollaborationDtos.ReportRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(reportService.createReport(request, SecurityUtils.getCurrentUserId()));
    }
}
