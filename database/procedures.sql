-- ============================================================================
-- CodeConnect MySQL 8+ Read-Only Stored Procedures
-- Safe to re-run (uses DROP PROCEDURE IF EXISTS).
-- ============================================================================

USE codeconnect;

DROP PROCEDURE IF EXISTS sp_get_team_summary;
DROP PROCEDURE IF EXISTS sp_get_user_activity_summary;
DROP PROCEDURE IF EXISTS sp_preview_cleanup_counts;

DELIMITER $$

-- 1. Team Summary Procedure (mirrors Team Leader dashboard metrics)
CREATE PROCEDURE sp_get_team_summary(IN p_team VARCHAR(100))
BEGIN
    SELECT
        u.team,
        COUNT(DISTINCT u.id) AS total_members,
        COUNT(DISTINCT CASE WHEN u.status = 'ACTIVE' THEN u.id END) AS active_members,
        COUNT(DISTINCT s.id) AS total_snippets,
        COUNT(DISTINCT q.id) AS total_questions,
        COUNT(DISTINCT CASE WHEN q.status = 'OPEN' THEN q.id END) AS open_questions,
        COUNT(DISTINCT a.id) AS total_answers,
        COUNT(DISTINCT d.id) AS total_discussions
    FROM users u
    LEFT JOIN snippets s ON s.author_id = u.id
    LEFT JOIN questions q ON q.author_id = u.id
    LEFT JOIN answers a ON a.author_id = u.id
    LEFT JOIN discussions d ON d.author_id = u.id
    WHERE LOWER(u.team) = LOWER(p_team)
    GROUP BY u.team;
END$$

-- 2. User Activity Summary Procedure (by email, excludes password_hash)
CREATE PROCEDURE sp_get_user_activity_summary(IN p_email VARCHAR(160))
BEGIN
    SELECT
        u.id,
        u.employee_id,
        u.name,
        u.email,
        u.role,
        u.team,
        u.status,
        (SELECT COUNT(*) FROM snippets s WHERE s.author_id = u.id) AS snippets_count,
        (SELECT COUNT(*) FROM questions q WHERE q.author_id = u.id) AS questions_count,
        (SELECT COUNT(*) FROM answers a WHERE a.author_id = u.id) AS answers_count,
        (SELECT COUNT(*) FROM discussions d WHERE d.author_id = u.id) AS discussions_count,
        (SELECT COUNT(*) FROM bookmarks b WHERE b.user_id = u.id) AS bookmarks_count,
        (SELECT COUNT(*) FROM notifications n WHERE n.recipient_id = u.id AND n.is_read = FALSE) AS unread_notifications
    FROM users u
    WHERE LOWER(u.email) = LOWER(p_email);
END$$

-- 3. Non-Destructive Cleanup Preview Procedure
CREATE PROCEDURE sp_preview_cleanup_counts()
BEGIN
    SELECT
        (SELECT COUNT(*) FROM revoked_tokens WHERE expires_at < UTC_TIMESTAMP()) AS expired_revoked_tokens,
        (SELECT COUNT(*) FROM notifications WHERE is_read = TRUE AND created_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 90 DAY)) AS read_notifications_over_90d,
        (SELECT COUNT(*) FROM activity_logs WHERE created_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 180 DAY)) AS activity_logs_over_180d;
END$$

DELIMITER ;
