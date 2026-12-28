package com.codeconnect.controller;

import com.codeconnect.dto.DiscoveryDtos;
import com.codeconnect.security.SecurityUtils;
import com.codeconnect.service.ExploreService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/explore")
public class ExploreController {

    private final ExploreService exploreService;

    public ExploreController(ExploreService exploreService) {
        this.exploreService = exploreService;
    }

    @GetMapping
    public ResponseEntity<DiscoveryDtos.ExploreResponse> explore(
        @RequestParam(required = false, defaultValue = "") String q,
        @RequestParam(defaultValue = "5") int limit
    ) {
        return ResponseEntity.ok(exploreService.searchAll(
            q, limit, SecurityUtils.getCurrentUserId(), SecurityUtils.getCurrentUserRole()
        ));
    }
}
