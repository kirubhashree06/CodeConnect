package com.codeconnect.controller;

import com.codeconnect.dto.AuthDtos;
import com.codeconnect.security.SecurityUtils;
import com.codeconnect.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final UserService userService;

    public ProfileController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<AuthDtos.UserResponse> getProfile() {
        return ResponseEntity.ok(userService.getUserById(SecurityUtils.getCurrentUserId()));
    }

    @PutMapping
    public ResponseEntity<AuthDtos.UserResponse> updateProfile(@Valid @RequestBody AuthDtos.ProfileUpdateRequest request) {
        return ResponseEntity.ok(userService.updateProfile(SecurityUtils.getCurrentUserId(), request));
    }

    @PatchMapping("/notification-preferences")
    public ResponseEntity<AuthDtos.UserResponse> updateNotificationPrefs(
        @Valid @RequestBody AuthDtos.NotificationPrefsDto prefs
    ) {
        return ResponseEntity.ok(userService.updateNotificationPreferences(SecurityUtils.getCurrentUserId(), prefs));
    }

    @PatchMapping("/password")
    public ResponseEntity<Void> changePassword(@Valid @RequestBody AuthDtos.ChangePasswordRequest request) {
        userService.changePassword(SecurityUtils.getCurrentUserId(), request);
        return ResponseEntity.noContent().build();
    }
}
