package com.codeconnect.controller;

import com.codeconnect.dto.CollaborationDtos;
import com.codeconnect.security.SecurityUtils;
import com.codeconnect.service.NotificationService;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<List<CollaborationDtos.NotificationResponse>> getMyNotifications(
        @RequestParam(defaultValue = "false") boolean unreadOnly
    ) {
        return ResponseEntity.ok(notificationService.getMyNotifications(SecurityUtils.getCurrentUserId(), unreadOnly));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Long>> getUnreadCount() {
        return ResponseEntity.ok(Map.of("unreadCount", notificationService.getUnreadCount(SecurityUtils.getCurrentUserId())));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<CollaborationDtos.NotificationResponse> markRead(@PathVariable Long id) {
        return ResponseEntity.ok(notificationService.markRead(id, SecurityUtils.getCurrentUserId()));
    }

    @PatchMapping("/read-all")
    public ResponseEntity<Map<String, Integer>> markAllRead() {
        return ResponseEntity.ok(Map.of("updated", notificationService.markAllRead(SecurityUtils.getCurrentUserId())));
    }

    @DeleteMapping
    public ResponseEntity<Void> clearNotifications() {
        notificationService.clearAll(SecurityUtils.getCurrentUserId());
        return ResponseEntity.noContent().build();
    }
}
