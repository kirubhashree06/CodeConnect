package com.codeconnect.dto;

import com.codeconnect.enums.UserRole;
import com.codeconnect.enums.UserStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Set;

public final class AuthDtos {

    private AuthDtos() {}

    public record LoginRequest(
        @NotBlank(message = "Email is required") @Email(message = "Invalid email format") String email,
        @NotBlank(message = "Password is required") String password,
        UserRole expectedRole
    ) {}

    public record RefreshRequest(
        @NotBlank(message = "Refresh token is required") String refreshToken
    ) {}

    public record AuthResponse(
        String accessToken,
        String refreshToken,
        String tokenType,
        long expiresInMs,
        UserResponse user
    ) {}

    public record UserResponse(
        Long id,
        String employeeId,
        String name,
        String email,
        UserRole role,
        String department,
        String team,
        String designation,
        String avatarUrl,
        String avatarTint,
        Set<String> skills,
        LocalDate joinedDate,
        UserStatus status,
        String bio,
        String location,
        NotificationPrefsDto notificationPrefs,
        Instant createdAt,
        Instant updatedAt
    ) {}

    public record CreateUserRequest(
        @NotBlank @Size(max = 32) String employeeId,
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Email @Size(max = 160) String email,
        @NotBlank @Size(min = 8, max = 100) String password,
        @NotNull UserRole role,
        @NotBlank @Size(max = 100) String department,
        @NotBlank @Size(max = 100) String team,
        @NotBlank @Size(max = 120) String designation,
        String avatarUrl,
        String avatarTint,
        Set<String> skills,
        String bio,
        String location
    ) {}

    public record UpdateUserRequest(
        @Size(max = 120) String name,
        UserRole role,
        @Size(max = 100) String department,
        @Size(max = 100) String team,
        @Size(max = 120) String designation,
        String avatarUrl,
        String avatarTint,
        Set<String> skills,
        String bio,
        String location
    ) {}

    public record UpdateUserStatusRequest(
        @NotNull UserStatus status
    ) {}

    public record ProfileUpdateRequest(
        @Size(max = 120) String name,
        @Size(max = 100) String department,
        @Size(max = 100) String team,
        @Size(max = 120) String designation,
        String avatarUrl,
        Set<String> skills,
        String bio,
        String location
    ) {}

    public record NotificationPrefsDto(
        boolean answers,
        boolean comments,
        boolean likes,
        boolean bookmarks,
        boolean teamUpdates,
        boolean announcements
    ) {}

    public record ChangePasswordRequest(
        @NotBlank(message = "Current password is required") String currentPassword,
        @NotBlank(message = "New password is required") @Size(min = 8, max = 100, message = "New password must be between 8 and 100 characters") String newPassword
    ) {}
}
