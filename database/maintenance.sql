-- ============================================================================
-- CodeConnect MySQL 8+ Non-Destructive Maintenance & Retention Audit Script
-- Safe to run anytime: only performs read-only audits and ANALYZE TABLE.
-- Destructive cleanup statements are intentionally commented out templates.
-- ============================================================================

USE codeconnect;

-- 1. Table Size & Row Count Audit
SELECT
    table_name,
    table_rows AS estimated_rows,
    ROUND(data_length / 1024 / 1024, 3) AS data_mb,
    ROUND(index_length / 1024 / 1024, 3) AS index_mb,
    ROUND((data_length + index_length) / 1024 / 1024, 3) AS total_mb
FROM information_schema.tables
WHERE table_schema = 'codeconnect'
ORDER BY (data_length + index_length) DESC, table_name ASC;

-- 2. Expired Revoked JWT Tokens Audit (candidates for purge)
SELECT COUNT(*) AS expired_revoked_tokens_count
FROM revoked_tokens
WHERE expires_at < UTC_TIMESTAMP();

-- Manual purge template (uncomment only when ready to delete expired tokens):
-- DELETE FROM revoked_tokens WHERE expires_at < UTC_TIMESTAMP();

-- 3. Old Read Notifications Audit (> 90 days)
SELECT COUNT(*) AS read_notifications_over_90d
FROM notifications
WHERE is_read = TRUE
  AND created_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 90 DAY);

-- Manual purge template (uncomment only when ready to archive/purge):
-- DELETE FROM notifications
-- WHERE is_read = TRUE AND created_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 90 DAY);

-- 4. Old Activity Logs Audit (> 180 days)
SELECT COUNT(*) AS activity_logs_over_180d
FROM activity_logs
WHERE created_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 180 DAY);

-- 5. Refresh Optimizer Statistics (non-destructive)
ANALYZE TABLE
    users,
    categories,
    tags,
    snippets,
    questions,
    answers,
    comments,
    knowledge_articles,
    bookmarks,
    discussions,
    discussion_replies,
    notifications,
    reports,
    activity_logs,
    revoked_tokens;
