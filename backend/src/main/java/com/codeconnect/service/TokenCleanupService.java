package com.codeconnect.service;

import com.codeconnect.repository.RevokedTokenRepository;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TokenCleanupService {

    private static final Logger log = LoggerFactory.getLogger(TokenCleanupService.class);

    private final RevokedTokenRepository revokedTokenRepository;

    public TokenCleanupService(RevokedTokenRepository revokedTokenRepository) {
        this.revokedTokenRepository = revokedTokenRepository;
    }

    @Scheduled(cron = "0 0 3 * * *")
    @Transactional
    public void purgeExpiredTokensScheduled() {
        purgeExpiredTokens(Instant.now());
    }

    @Transactional
    public void purgeExpiredTokens(Instant cutoff) {
        revokedTokenRepository.deleteByExpiresAtBefore(cutoff);
        log.debug("Purged expired revoked tokens before {}", cutoff);
    }
}
