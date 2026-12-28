package com.codeconnect.security;

import static org.junit.jupiter.api.Assertions.*;

import com.codeconnect.entity.User;
import com.codeconnect.enums.UserRole;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class JwtServiceTest {

    private static final String TEST_SECRET =
        "VGVzdFNlY3JldEtleUZvckNvZGVDb25uZWN0QXBpVGVzdGluZ0pXVFNpZ25pbmdLZXkxMjM0NTY=";

    private JwtService jwtService;
    private User user;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService(TEST_SECRET, 60_000, 120_000);
        user = new User();
        user.setId(42L);
        user.setEmail("dev@codeconnect.com");
        user.setRole(UserRole.DEVELOPER);
    }

    @Test
    void shortSecret_throwsIllegalArgument() {
        assertThrows(IllegalArgumentException.class, () -> new JwtService("shortsecret", 60_000, 120_000));
    }

    @Test
    void generateTokens_haveDistinctIdsAndCorrectTypes() {
        String first = jwtService.generateAccessToken(user);
        String second = jwtService.generateAccessToken(user);
        String refresh = jwtService.generateRefreshToken(user);

        assertNotEquals(first, second);
        assertEquals("access", jwtService.extractTokenType(first));
        assertEquals("refresh", jwtService.extractTokenType(refresh));
        assertTrue(jwtService.isTokenValid(first, "dev@codeconnect.com"));
        assertFalse(jwtService.isTokenValid(first, "other@codeconnect.com"));
    }

    @Test
    void expiredToken_throwsJwtException() {
        JwtService shortLived = new JwtService(TEST_SECRET, -1_000, -1_000);
        String expired = shortLived.generateAccessToken(user);
        assertThrows(JwtException.class, () -> jwtService.extractEmail(expired));
    }

    @Test
    void tamperedToken_throwsJwtException() {
        String token = jwtService.generateAccessToken(user);
        String tampered = token + "tamper";
        assertThrows(JwtException.class, () -> jwtService.parseClaims(tampered));
    }
}
