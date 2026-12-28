package com.codeconnect.security;

import com.codeconnect.enums.UserRole;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {}

    public static CustomUserDetails getCurrentUserDetails() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof CustomUserDetails details)) {
            throw new IllegalStateException("No authenticated user found in security context.");
        }
        return details;
    }

    public static Long getCurrentUserId() {
        return getCurrentUserDetails().getId();
    }

    public static UserRole getCurrentUserRole() {
        return getCurrentUserDetails().getRole();
    }

    public static boolean isAdmin() {
        return getCurrentUserRole() == UserRole.ADMIN;
    }

    public static boolean isTeamLeader() {
        return getCurrentUserRole() == UserRole.TEAM_LEADER;
    }
}
