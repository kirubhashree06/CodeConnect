-- ============================================================================
-- CodeConnect MySQL 8+ EXPLAIN Query Plan Verification Script
-- Non-destructive: inspects execution plans for core application queries.
-- ============================================================================

USE codeconnect;

-- 1. Published Snippets Feed (ordered by created_at DESC)
EXPLAIN
SELECT id, title, language, category_id, author_id, views, likes, created_at
FROM snippets
WHERE status = 'PUBLISHED'
ORDER BY created_at DESC
LIMIT 20;

-- 2. Published Snippets by Language
EXPLAIN
SELECT language, COUNT(*) AS snippet_count
FROM snippets
WHERE status = 'PUBLISHED'
GROUP BY language;

-- 3. Open Questions Feed
EXPLAIN
SELECT id, title, technology, author_id, created_at
FROM questions
WHERE status = 'OPEN'
ORDER BY created_at DESC
LIMIT 20;

-- 4. Unread Notifications for Recipient
EXPLAIN
SELECT id, type, title, target_path, created_at
FROM notifications
WHERE recipient_id = 3 AND is_read = FALSE
ORDER BY created_at DESC
LIMIT 20;

-- 5. Pending Moderation Reports Queue
EXPLAIN
SELECT id, content_type, content_id, content_title, reporter_id, created_at
FROM reports
WHERE status = 'PENDING'
ORDER BY created_at DESC;

-- 6. Polymorphic Comments Lookup
EXPLAIN
SELECT id, author_id, content, created_at
FROM comments
WHERE target_type = 'SNIPPET' AND target_id = 1
ORDER BY created_at ASC;
