-- ============================================================================
-- CodeConnect Operational & Moderation Reporting Queries (MySQL 8+)
-- ============================================================================

USE codeconnect;

-- 1. Moderation Report Aging & Status Summary
SELECT
    status,
    COUNT(*) AS report_count,
    MIN(created_at) AS oldest_report,
    MAX(created_at) AS newest_report
FROM reports
GROUP BY status
ORDER BY FIELD(status, 'PENDING', 'REVIEWED', 'RESOLVED', 'DISMISSED');

-- 2. Flagged Content Audit (Snippets & Questions)
SELECT 'SNIPPET' AS content_type, id, title, author_id, updated_at
FROM snippets
WHERE status = 'FLAGGED'
UNION ALL
SELECT 'QUESTION' AS content_type, id, title, author_id, updated_at
FROM questions
WHERE status = 'FLAGGED'
ORDER BY updated_at DESC;

-- 3. Unanswered Open Questions Report (Oldest First)
SELECT
    q.id,
    q.title,
    q.technology,
    u.name AS author_name,
    u.team AS author_team,
    TIMESTAMPDIFF(DAY, q.created_at, UTC_TIMESTAMP()) AS age_days,
    q.views,
    q.created_at
FROM questions q
JOIN users u ON u.id = q.author_id
WHERE q.status = 'OPEN'
ORDER BY q.created_at ASC;

-- 4. Tag Usage Across Snippets, Questions, and Discussions
SELECT
    t.name AS tag_name,
    t.slug,
    COUNT(DISTINCT st.snippet_id) AS snippet_uses,
    COUNT(DISTINCT qt.question_id) AS question_uses,
    COUNT(DISTINCT dt.discussion_id) AS discussion_uses,
    (
        COUNT(DISTINCT st.snippet_id) +
        COUNT(DISTINCT qt.question_id) +
        COUNT(DISTINCT dt.discussion_id)
    ) AS total_uses
FROM tags t
LEFT JOIN snippet_tags st ON st.tag_id = t.id
LEFT JOIN question_tags qt ON qt.tag_id = t.id
LEFT JOIN discussion_tags dt ON dt.tag_id = t.id
GROUP BY t.id, t.name, t.slug
ORDER BY total_uses DESC, t.name ASC;

-- 5. Most Bookmarked Content Report
SELECT
    b.target_type,
    b.target_id,
    COUNT(*) AS bookmark_count
FROM bookmarks b
GROUP BY b.target_type, b.target_id
ORDER BY bookmark_count DESC
LIMIT 20;

-- 6. Inactive Users & Notification Opt-Out Summary
SELECT
    status,
    COUNT(*) AS users_count,
    SUM(CASE WHEN notif_answers = FALSE THEN 1 ELSE 0 END) AS muted_answers,
    SUM(CASE WHEN notif_comments = FALSE THEN 1 ELSE 0 END) AS muted_comments,
    SUM(CASE WHEN notif_announcements = FALSE THEN 1 ELSE 0 END) AS muted_announcements
FROM users
GROUP BY status;
