-- ============================================================================
-- CodeConnect Dashboard Analytics Queries (MySQL 8+)
-- Supports Admin & Team Leader analytics dashboards.
-- ============================================================================

USE codeconnect;

-- 1. Platform Overview KPIs
SELECT
    (SELECT COUNT(*) FROM users WHERE status = 'ACTIVE') AS active_users,
    (SELECT COUNT(*) FROM snippets WHERE status = 'PUBLISHED') AS published_snippets,
    (SELECT COUNT(*) FROM questions) AS total_questions,
    (SELECT ROUND(
        100.0 * SUM(CASE WHEN status = 'ANSWERED' THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0),
        1
    ) FROM questions) AS question_resolution_pct,
    (SELECT COUNT(*) FROM discussions) AS total_discussions,
    (SELECT COUNT(*) FROM knowledge_articles) AS total_articles;

-- 2. Snippets & Views by Category
SELECT
    COALESCE(c.name, 'Uncategorized') AS category_name,
    COUNT(s.id) AS snippet_count,
    COALESCE(SUM(s.views), 0) AS total_views,
    COALESCE(SUM(s.likes), 0) AS total_likes
FROM categories c
LEFT JOIN snippets s ON s.category_id = c.id AND s.status = 'PUBLISHED'
GROUP BY c.id, c.name
ORDER BY snippet_count DESC, total_views DESC;

-- 3. Top Contributors (Snippets + Questions + Answers + Discussions)
SELECT
    u.id,
    u.name,
    u.team,
    u.role,
    COUNT(DISTINCT s.id) AS snippets_count,
    COUNT(DISTINCT q.id) AS questions_count,
    COUNT(DISTINCT a.id) AS answers_count,
    COUNT(DISTINCT d.id) AS discussions_count,
    (
        COUNT(DISTINCT s.id) +
        COUNT(DISTINCT q.id) +
        COUNT(DISTINCT a.id) +
        COUNT(DISTINCT d.id)
    ) AS total_contributions
FROM users u
LEFT JOIN snippets s ON s.author_id = u.id
LEFT JOIN questions q ON q.author_id = u.id
LEFT JOIN answers a ON a.author_id = u.id
LEFT JOIN discussions d ON d.author_id = u.id
WHERE u.status = 'ACTIVE'
GROUP BY u.id, u.name, u.team, u.role
ORDER BY total_contributions DESC, u.name ASC
LIMIT 10;

-- 4. Team-by-Team Activity Breakdown
SELECT
    u.team,
    COUNT(DISTINCT u.id) AS members,
    COUNT(DISTINCT s.id) AS snippets,
    COUNT(DISTINCT q.id) AS questions,
    COUNT(DISTINCT a.id) AS answers,
    COUNT(DISTINCT d.id) AS discussions
FROM users u
LEFT JOIN snippets s ON s.author_id = u.id
LEFT JOIN questions q ON q.author_id = u.id
LEFT JOIN answers a ON a.author_id = u.id
LEFT JOIN discussions d ON d.author_id = u.id
GROUP BY u.team
ORDER BY snippets DESC, answers DESC;

-- 5. Daily Content Creation Trend (Last 30 Days)
SELECT
    activity_date,
    SUM(snippets_created) AS snippets_created,
    SUM(questions_created) AS questions_created,
    SUM(discussions_created) AS discussions_created
FROM (
    SELECT DATE(created_at) AS activity_date, COUNT(*) AS snippets_created, 0 AS questions_created, 0 AS discussions_created
    FROM snippets
    WHERE created_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 30 DAY)
    GROUP BY DATE(created_at)
    UNION ALL
    SELECT DATE(created_at), 0, COUNT(*), 0
    FROM questions
    WHERE created_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 30 DAY)
    GROUP BY DATE(created_at)
    UNION ALL
    SELECT DATE(created_at), 0, 0, COUNT(*)
    FROM discussions
    WHERE created_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 30 DAY)
    GROUP BY DATE(created_at)
) daily
GROUP BY activity_date
ORDER BY activity_date DESC;

-- 6. Top Skills Across Active Users
SELECT
    us.skill,
    COUNT(*) AS user_count
FROM user_skills us
JOIN users u ON u.id = us.user_id
WHERE u.status = 'ACTIVE'
GROUP BY us.skill
ORDER BY user_count DESC, us.skill ASC
LIMIT 15;
