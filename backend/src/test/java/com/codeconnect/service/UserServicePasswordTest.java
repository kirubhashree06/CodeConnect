package com.codeconnect.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.codeconnect.dto.AuthDtos;
import com.codeconnect.entity.User;
import com.codeconnect.exception.BadRequestException;
import com.codeconnect.repository.UserRepository;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class UserServicePasswordTest {

    @Mock private UserRepository userRepository;
    @Mock private ActivityLogService activityLogService;

    private PasswordEncoder passwordEncoder;
    private UserService userService;
    private User user;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        userService = new UserService(userRepository, passwordEncoder, activityLogService);
        user = new User();
        user.setId(7L);
        user.setEmail("dev@codeconnect.com");
        user.setPasswordHash(passwordEncoder.encode("Current@123"));
    }

    @Test
    void changePassword_wrongCurrentPassword_throwsBadRequest() {
        when(userRepository.findById(7L)).thenReturn(Optional.of(user));
        assertThrows(BadRequestException.class, () ->
            userService.changePassword(7L, new AuthDtos.ChangePasswordRequest("Wrong@123", "NewPass@456"))
        );
        verify(userRepository, never()).save(any());
    }

    @Test
    void changePassword_sameAsCurrent_throwsBadRequest() {
        when(userRepository.findById(7L)).thenReturn(Optional.of(user));
        assertThrows(BadRequestException.class, () ->
            userService.changePassword(7L, new AuthDtos.ChangePasswordRequest("Current@123", "Current@123"))
        );
        verify(userRepository, never()).save(any());
    }

    @Test
    void changePassword_validRequest_hashesNewPasswordAndLogsActivity() {
        when(userRepository.findById(7L)).thenReturn(Optional.of(user));
        userService.changePassword(7L, new AuthDtos.ChangePasswordRequest("Current@123", "NewStrong@456"));

        assertTrue(passwordEncoder.matches("NewStrong@456", user.getPasswordHash()));
        verify(userRepository).save(user);
        verify(activityLogService).record(user, "PASSWORD_CHANGED", "USER", 7L, "User changed password");
    }
}
