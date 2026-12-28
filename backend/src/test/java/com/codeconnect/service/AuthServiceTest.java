package com.codeconnect.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.codeconnect.dto.AuthDtos;
import com.codeconnect.entity.User;
import com.codeconnect.enums.UserRole;
import com.codeconnect.enums.UserStatus;
import com.codeconnect.repository.RevokedTokenRepository;
import com.codeconnect.repository.UserRepository;
import com.codeconnect.security.JwtService;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private RevokedTokenRepository revokedTokenRepository;
    @Mock
    private ActivityLogService activityLogService;

    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private AuthService authService;
    private User activeDev;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        jwtService = new JwtService(
            "VGVzdFNlY3JldEtleUZvckNvZGVDb25uZWN0QXBpVGVzdGluZ0pXVFNpZ25pbmdLZXkxMjM0NTY=",
            3600000,
            86400000
        );
        authService = new AuthService(userRepository, revokedTokenRepository, passwordEncoder, jwtService, activityLogService);

        activeDev = new User();
        activeDev.setId(1L);
        activeDev.setEmployeeId("CC-1042");
        activeDev.setName("Kavitha S");
        activeDev.setEmail("developer@codeconnect.com");
        activeDev.setPasswordHash(passwordEncoder.encode("SecretPass123!"));
        activeDev.setRole(UserRole.DEVELOPER);
        activeDev.setDepartment("Core Platform");
        activeDev.setTeam("Frontend Architecture");
        activeDev.setDesignation("Senior Software Engineer");
        activeDev.setJoinedDate(LocalDate.of(2023, 3, 14));
        activeDev.setStatus(UserStatus.ACTIVE);
    }

    @Test
    void login_success_returnsValidJwtAndUser() {
        when(userRepository.findByEmailIgnoreCase("developer@codeconnect.com"))
            .thenReturn(Optional.of(activeDev));

        AuthDtos.AuthResponse response = authService.login(
            new AuthDtos.LoginRequest("developer@codeconnect.com", "SecretPass123!", UserRole.DEVELOPER)
        );

        assertNotNull(response.accessToken());
        assertNotNull(response.refreshToken());
        assertEquals("Bearer", response.tokenType());
        assertEquals("developer@codeconnect.com", jwtService.extractEmail(response.accessToken()));
        assertTrue(jwtService.isTokenValid(response.accessToken(), "developer@codeconnect.com"));
        verify(activityLogService).record(eq(activeDev), eq("LOGIN"), eq("USER"), eq(1L), any());
    }

    @Test
    void login_invalidPassword_throwsBadCredentials() {
        when(userRepository.findByEmailIgnoreCase("developer@codeconnect.com"))
            .thenReturn(Optional.of(activeDev));

        assertThrows(BadCredentialsException.class, () ->
            authService.login(new AuthDtos.LoginRequest("developer@codeconnect.com", "WrongPassword", null))
        );
        verify(activityLogService, never()).record(any(), any(), any(), any(), any());
    }

    @Test
    void login_inactiveUser_throwsDisabledException() {
        activeDev.setStatus(UserStatus.INACTIVE);
        when(userRepository.findByEmailIgnoreCase("developer@codeconnect.com"))
            .thenReturn(Optional.of(activeDev));

        assertThrows(DisabledException.class, () ->
            authService.login(new AuthDtos.LoginRequest("developer@codeconnect.com", "SecretPass123!", null))
        );
    }

    @Test
    void login_wrongExpectedRole_throwsBadCredentials() {
        when(userRepository.findByEmailIgnoreCase("developer@codeconnect.com"))
            .thenReturn(Optional.of(activeDev));

        assertThrows(BadCredentialsException.class, () ->
            authService.login(new AuthDtos.LoginRequest("developer@codeconnect.com", "SecretPass123!", UserRole.ADMIN))
        );
    }
}
