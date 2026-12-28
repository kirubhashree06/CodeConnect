-- ============================================================================
-- CodeConnect Verification & Operational Queries (MySQL 8+)
-- Mirrors the backend JPA repository, moderation, and dashboard queries.
--
-- Related specialized scripts:
--   - integrity_checks.sql  : Enum, orphan, and state consistency checks
--   - analytics_queries.sql : Admin & Team Leader dashboard KPIs
--   - reporting_queries.sql : Moderation, tag usage, and audit reports
--   - test_database.sql     : Automated schema & constraint test suite
-- ============================================================================

USE codeconnect;

-- 1. Verify all 19 application tables (plus flyway_schema_history if managed by Flyway)
SELECT table_name, engine, table_collation, table_rows
FROM information_schema.tables
WHERE table_schema = 'codeconnect'
ORDER BY table_name;

-- 2. Verify Primary Keys, Foreign Keys, and Flyway Migration History
SELECT
    constraint_type,
    COUNT(*) AS constraint_count
FROM information_schema.table_constraints
WHERE table_schema = 'codeconnect'
  AND table_name <> 'flyway_schema_history'
  AND constraint_type IN ('PRIMARY KEY', 'FOREIGN KEY', 'UNIQUE')
GROUP BY constraint_type
ORDER BY constraint_type;

SELECT
    table_name,
    constraint_name,
    column_name,
    referenced_table_name,
    referenced_column_name
FROM information_schema.key_column_usage
WHERE table_schema = 'codeconnect'
  AND referenced_table_name IS NOT NULL
ORDER BY table_name, constraint_name;

-- 3. Admin Dashboard Summary Counts (mirrors DashboardService.getAdminDashboard)
SELECT
    (SELECT COUNT(*) FROM users) AS total_users,
    (SELECT COUNT(*) FROM users WHERE status = 'ACTIVE') AS active_users,
    (SELECT COUNT(*) FROM snippets) AS total_snippets,
    (SELECT COUNT(*) FROM snippets WHERE status = 'PUBLISHED') AS published_snippets,
    (SELECT COUNT(*) FROM questions) AS total_questions,
    (SELECT COUNT(*) FROM questions WHERE status = 'ANSWERED') AS answered_questions,
    (SELECT COUNT(*) FROM answers) AS total_answers,
    (SELECT COUNT(*) FROM answers WHERE is_accepted = TRUE) AS accepted_answers,
    (SELECT COUNT(*) FROM discussions) AS total_discussions,
    (SELECT COUNT(*) FROM reports WHERE status = 'PENDING') AS pending_reports,
    (SELECT COUNT(*) FROM categories) AS total_categories;

-- 4. Published Snippets by Language (mirrors SnippetRepository.countByLanguagePublished)
SELECT language, COUNT(*) AS snippet_count
FROM snippets
WHERE status = 'PUBLISHED'
GROUP BY language
ORDER BY snippet_count DESC;

-- 5. Users by Role & Status
SELECT role, status, COUNT(*) AS user_count
FROM users
GROUP BY role, status
ORDER BY role, status;

-- 6. Snippets with Category, Author, and Tags
SELECT
    s.id,
    s.title,
    s.language,
    s.status,
    c.name AS category_name,
    u.name AS author_name,
    GROUP_CONCAT(t.name ORDER BY t.name SEPARATOR ', ') AS tags,
    s.views,
    s.likes,
    s.created_at
FROM snippets s
LEFT JOIN categories c ON c.id = s.category_id
JOIN users u ON u.id = s.author_id
LEFT JOIN snippet_tags st ON st.snippet_id = s.id
LEFT JOIN tags t ON t.id = st.tag_id
GROUP BY s.id, s.title, s.language, s.status, c.name, u.name, s.views, s.likes, s.created_at
ORDER BY s.created_at DESC;

-- 7. Questions with Answer Counts and Accepted Status
SELECT
    q.id,
    q.title,
    q.technology,
    q.status,
    u.name AS author_name,
    COUNT(a.id) AS answer_count,
    SUM(CASE WHEN a.is_accepted = TRUE THEN 1 ELSE 0 END) AS accepted_count,
    q.created_at
FROM questions q
JOIN users u ON u.id = q.author_id
LEFT JOIN answers a ON a.question_id = q.id
GROUP BY q.id, q.title, q.technology, q.status, u.name, q.created_at
ORDER BY q.created_at DESC;

-- 8. Discussions with Reply Counts and Tags
SELECT
    d.id,
    d.title,
    d.channel,
    u.name AS author_name,
    COUNT(DISTINCT r.id) AS reply_count,
    GROUP_CONCAT(DISTINCT t.name ORDER BY t.name SEPARATOR ', ') AS tags,
    d.created_at
FROM discussions d
JOIN users u ON u.id = d.author_id
LEFT JOIN discussion_replies r ON r.discussion_id = d.id
LEFT JOIN discussion_tags dt ON dt.discussion_id = d.id
LEFT JOIN tags t ON t.id = dt.tag_id
GROUP BY d.id, d.title, d.channel, u.name, d.created_at
ORDER BY d.created_at DESC;

-- 9. Knowledge Articles with Category & Author
SELECT
    ka.id,
    ka.title,
    c.name AS category_name,
    u.name AS author_name,
    ka.read_time,
    ka.views,
    ka.created_at
FROM knowledge_articles ka
LEFT JOIN categories c ON c.id = ka.category_id
JOIN users u ON u.id = ka.author_id
ORDER BY ka.created_at DESC;

-- 10. Team Leader Scoped Metrics (replace 'Frontend Architecture' as needed)
SELECT
    u.team,
    COUNT(DISTINCT u.id) AS team_members,
    COUNT(DISTINCT s.id) AS team_snippets,
    COUNT(DISTINCT q.id) AS team_questions,
    COUNT(DISTINCT a.id) AS team_answers,
    COUNT(DISTINCT d.id) AS team_discussions
FROM users u
LEFT JOIN snippets s ON s.author_id = u.id
LEFT JOIN questions q ON q.author_id = u.id
LEFT JOIN answers a ON a.author_id = u.id
LEFT JOIN discussions d ON d.author_id = u.id
WHERE LOWER(u.team) = LOWER('Frontend Architecture')
GROUP BY u.team;

-- 11. Moderation Queue & Recent Activity Logs
SELECT
    r.id,
    r.content_type,
    r.content_id,
    r.content_title,
    r.status,
    rep.email AS reporter_email,
    rev.email AS reviewer_email,
    r.created_at
FROM reports r
JOIN users rep ON rep.id = r.reporter_id
LEFT JOIN users rev ON rev.id = r.reviewer_id
ORDER BY r.created_at DESC;

SELECT
    al.id,
    u.email AS actor_email,
    al.action,
    al.target_type,
    al.target_id,
    al.details,
    al.created_at
FROM activity_logs al
JOIN users u ON u.id = al.user_id
ORDER BY al.created_at DESC
LIMIT 50;

-- 12. Polymorphic Comments & Bookmarks Summary
SELECT target_type, COUNT(*) AS comment_count
FROM comments
GROUP BY target_type;

SELECT target_type, COUNT(*) AS bookmark_count
FROM bookmarks
GROUP BY target_type;

-- 13. Unread Notifications per User
SELECT
    u.email,
    COUNT(n.id) AS unread_count
FROM users u
LEFT JOIN notifications n ON n.recipient_id = u.id AND n.is_read = FALSE
GROUP BY u.id, u.email
ORDER BY unread_count DESC;

-- 14. Expired Revoked JWT Tokens (maintenance check)
SELECT COUNT(*) AS expired_revoked_tokens
FROM revoked_tokens
WHERE expires_at < UTC_TIMESTAMP();
