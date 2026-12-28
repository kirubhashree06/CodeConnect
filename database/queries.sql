-- ============================================================================
-- CodeConnect Verification & Operational Queries (MySQL 8+)
-- Mirrors the backend JPA repository and dashboard analytics queries.
-- ============================================================================

USE codeconnect;

-- 1. Verify all 19 tables exist
SELECT table_name, table_rows
FROM information_schema.tables
WHERE table_schema = 'codeconnect'
ORDER BY table_name;

-- 2. Admin Dashboard Summary Counts (mirrors DashboardService.getAdminDashboard)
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

-- 3. Published Snippets by Language (mirrors SnippetRepository.countByLanguagePublished)
SELECT language, COUNT(*) AS snippet_count
FROM snippets
WHERE status = 'PUBLISHED'
GROUP BY language
ORDER BY snippet_count DESC;

-- 4. Users by Role & Team
SELECT role, status, COUNT(*) AS user_count
FROM users
GROUP BY role, status
ORDER BY role, status;

-- 5. Snippets with Category, Author, and Tags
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

-- 6. Questions with Answer Counts and Accepted Status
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

-- 7. Team Leader Scoped Metrics (replace 'Frontend Architecture' as needed)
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

-- 8. Unread Notifications per User
SELECT
    u.email,
    COUNT(n.id) AS unread_count
FROM users u
LEFT JOIN notifications n ON n.recipient_id = u.id AND n.is_read = FALSE
GROUP BY u.id, u.email
ORDER BY unread_count DESC;

-- 9. Cleanup Expired Revoked JWT Tokens (maintenance query)
SELECT COUNT(*) AS expired_revoked_tokens
FROM revoked_tokens
WHERE expires_at < UTC_TIMESTAMP();
