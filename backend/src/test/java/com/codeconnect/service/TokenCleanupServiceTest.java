package com.codeconnect.service;

import static org.mockito.Mockito.*;

import com.codeconnect.repository.RevokedTokenRepository;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class TokenCleanupServiceTest {

    @Mock
    private RevokedTokenRepository revokedTokenRepository;

    @InjectMocks
    private TokenCleanupService tokenCleanupService;

    @Test
    void purgeExpiredTokens_deletesTokensBeforeCutoff() {
        Instant cutoff = Instant.parse("2026-12-28T03:00:00Z");
        tokenCleanupService.purgeExpiredTokens(cutoff);
        verify(revokedTokenRepository).deleteByExpiresAtBefore(cutoff);
    }
}
