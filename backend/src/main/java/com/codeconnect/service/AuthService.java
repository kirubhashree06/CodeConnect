package com.codeconnect.service;

import com.codeconnect.dto.AuthDtos;
import com.codeconnect.entity.RevokedToken;
import com.codeconnect.entity.User;
import com.codeconnect.enums.UserStatus;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.mapper.DtoMapper;
import com.codeconnect.repository.RevokedTokenRepository;
import com.codeconnect.repository.UserRepository;
import com.codeconnect.security.JwtService;
import com.codeconnect.util.TextUtils;
import io.jsonwebtoken.JwtException;
import java.time.Instant;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RevokedTokenRepository revokedTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final ActivityLogService activityLogService;

    public AuthService(
        UserRepository userRepository,
        RevokedTokenRepository revokedTokenRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService,
        ActivityLogService activityLogService
    ) {
        this.userRepository = userRepository;
        this.revokedTokenRepository = revokedTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.activityLogService = activityLogService;
    }

    @Transactional
    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new BadCredentialsException("Invalid email or password."));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password.");
        }

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new DisabledException("This account is currently deactivated. Contact your administrator.");
        }

        if (request.expectedRole() != null && user.getRole() != request.expectedRole()) {
            throw new BadCredentialsException("This account is not registered under the requested role.");
        }

        String accessToken = jwtService.generateAccessToken(user);
        String refreshToken = jwtService.generateRefreshToken(user);
        activityLogService.record(user, "LOGIN", "USER", user.getId(), "User authenticated successfully");

        return new AuthDtos.AuthResponse(
            accessToken,
            refreshToken,
            "Bearer",
            jwtService.getAccessExpirationMs(),
            DtoMapper.toUserResponse(user)
        );
    }

    @Transactional
    public AuthDtos.AuthResponse refresh(AuthDtos.RefreshRequest request) {
        String token = request.refreshToken().trim();
        String hash = TextUtils.sha256Hex(token);
        if (revokedTokenRepository.existsByTokenHash(hash)) {
            throw new BadCredentialsException("Refresh token has been revoked.");
        }
        try {
            if (!"refresh".equals(jwtService.extractTokenType(token))) {
                throw new BadCredentialsException("Invalid refresh token type.");
            }
            String email = jwtService.extractEmail(token);
            User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BadCredentialsException("User not found."));
            if (user.getStatus() != UserStatus.ACTIVE) {
                throw new DisabledException("This account is deactivated.");
            }
            if (!jwtService.isTokenValid(token, email)) {
                throw new BadCredentialsException("Refresh token is expired or invalid.");
            }
            String newAccessToken = jwtService.generateAccessToken(user);
            String newRefreshToken = jwtService.generateRefreshToken(user);
            revokeRawToken(token);
            return new AuthDtos.AuthResponse(
                newAccessToken,
                newRefreshToken,
                "Bearer",
                jwtService.getAccessExpirationMs(),
                DtoMapper.toUserResponse(user)
            );
        } catch (JwtException | IllegalArgumentException ex) {
            throw new BadCredentialsException("Refresh token is invalid or expired.");
        }
    }

    @Transactional
    public void logout(String authHeader, User currentUser) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7).trim();
            if (!token.isEmpty()) {
                revokeRawToken(token);
            }
        }
        if (currentUser != null) {
            activityLogService.record(currentUser, "LOGOUT", "USER", currentUser.getId(), "User logged out");
        }
    }

    @Transactional(readOnly = true)
    public AuthDtos.UserResponse getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
        return DtoMapper.toUserResponse(user);
    }

    private void revokeRawToken(String token) {
        String hash = TextUtils.sha256Hex(token);
        if (revokedTokenRepository.existsByTokenHash(hash)) {
            return;
        }
        try {
            Instant expiry = jwtService.extractExpiration(token);
            RevokedToken revoked = new RevokedToken();
            revoked.setTokenHash(hash);
            revoked.setExpiresAt(expiry);
            revokedTokenRepository.save(revoked);
        } catch (JwtException | IllegalArgumentException ignored) {
            // Token already malformed or expired
        }
    }
}
