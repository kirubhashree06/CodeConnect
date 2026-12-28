-- ============================================================================
-- CodeConnect MySQL 8+ Performance Indexes
-- Adds composite indexes for high-traffic filtering, sorting, and dashboard
-- queries without altering table columns or JPA validation compatibility.
-- Safe to re-run (checks information_schema.statistics before creating).
-- ============================================================================

USE codeconnect;

DROP PROCEDURE IF EXISTS add_index_if_missing;

DELIMITER $$
CREATE PROCEDURE add_index_if_missing(
    IN p_table VARCHAR(64),
    IN p_index VARCHAR(64),
    IN p_columns VARCHAR(255)
)
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.statistics
        WHERE table_schema = DATABASE()
          AND table_name = p_table
          AND index_name = p_index
    ) THEN
        SET @sql = CONCAT('CREATE INDEX ', p_index, ' ON ', p_table, ' (', p_columns, ')');
        PREPARE stmt FROM @sql;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
    END IF;
END$$
DELIMITER ;

-- Snippets: status + created_at (published feed pagination) & status + language (analytics)
CALL add_index_if_missing('snippets', 'idx_snippets_status_created', 'status, created_at');
CALL add_index_if_missing('snippets', 'idx_snippets_status_language', 'status, language');

-- Questions: status + created_at (open/answered queue) & technology + status
CALL add_index_if_missing('questions', 'idx_questions_status_created', 'status, created_at');
CALL add_index_if_missing('questions', 'idx_questions_tech_status', 'technology, status');

-- Answers: question_id + is_accepted + helpful_votes (ordered answer display)
CALL add_index_if_missing('answers', 'idx_answers_q_accepted_votes', 'question_id, is_accepted, helpful_votes');

-- Notifications: recipient_id + is_read + created_at (unread bell & feed)
CALL add_index_if_missing('notifications', 'idx_notifications_rec_read_created', 'recipient_id, is_read, created_at');

-- Reports: status + created_at (moderation queue)
CALL add_index_if_missing('reports', 'idx_reports_status_created', 'status, created_at');

-- Activity Logs: user_id + created_at (user & admin audit timeline)
CALL add_index_if_missing('activity_logs', 'idx_activity_user_created', 'user_id, created_at');

-- Discussions: channel + created_at (channel feed)
CALL add_index_if_missing('discussions', 'idx_discussions_channel_created', 'channel, created_at');

DROP PROCEDURE IF EXISTS add_index_if_missing;
