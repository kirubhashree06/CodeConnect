-- ============================================================================
-- CodeConnect Read-Only Reporting Views (MySQL 8+)
-- Safe to re-run (uses CREATE OR REPLACE VIEW).
-- ============================================================================

USE codeconnect;

-- 1. Published Snippets Summary (with category, author, and comma-separated tags)
CREATE OR REPLACE VIEW vw_published_snippets_summary AS
SELECT
    s.id,
    s.title,
    s.language,
    COALESCE(c.name, 'Uncategorized') AS category_name,
    u.id AS author_id,
    u.name AS author_name,
    u.team AS author_team,
    GROUP_CONCAT(t.name ORDER BY t.name SEPARATOR ', ') AS tags,
    s.views,
    s.likes,
    s.created_at,
    s.updated_at
FROM snippets s
LEFT JOIN categories c ON c.id = s.category_id
JOIN users u ON u.id = s.author_id
LEFT JOIN snippet_tags st ON st.snippet_id = s.id
LEFT JOIN tags t ON t.id = st.tag_id
WHERE s.status = 'PUBLISHED'
GROUP BY
    s.id, s.title, s.language, c.name,
    u.id, u.name, u.team, s.views, s.likes, s.created_at, s.updated_at;

-- 2. Question Resolution Summary (with answer counts and accepted status)
CREATE OR REPLACE VIEW vw_question_resolution_summary AS
SELECT
    q.id,
    q.title,
    q.technology,
    q.status,
    u.id AS author_id,
    u.name AS author_name,
    u.team AS author_team,
    COUNT(a.id) AS answer_count,
    COALESCE(SUM(CASE WHEN a.is_accepted = TRUE THEN 1 ELSE 0 END), 0) AS accepted_answer_count,
    q.views,
    q.likes,
    q.created_at,
    q.updated_at
FROM questions q
JOIN users u ON u.id = q.author_id
LEFT JOIN answers a ON a.question_id = q.id
GROUP BY
    q.id, q.title, q.technology, q.status,
    u.id, u.name, u.team, q.views, q.likes, q.created_at, q.updated_at;

-- 3. Team Contribution Summary (for Team Leader & Admin dashboards)
CREATE OR REPLACE VIEW vw_team_contribution_summary AS
SELECT
    u.team,
    COUNT(DISTINCT u.id) AS total_members,
    COUNT(DISTINCT CASE WHEN u.status = 'ACTIVE' THEN u.id END) AS active_members,
    COUNT(DISTINCT s.id) AS total_snippets,
    COUNT(DISTINCT q.id) AS total_questions,
    COUNT(DISTINCT a.id) AS total_answers,
    COUNT(DISTINCT d.id) AS total_discussions
FROM users u
LEFT JOIN snippets s ON s.author_id = u.id
LEFT JOIN questions q ON q.author_id = u.id
LEFT JOIN answers a ON a.author_id = u.id
LEFT JOIN discussions d ON d.author_id = u.id
GROUP BY u.team;

-- 4. Moderation Queue View (reports joined with reporter and reviewer)
CREATE OR REPLACE VIEW vw_moderation_queue AS
SELECT
    r.id AS report_id,
    r.content_type,
    r.content_id,
    r.content_title,
    r.status,
    r.reason,
    r.notes,
    rep.id AS reporter_id,
    rep.email AS reporter_email,
    rep.team AS reporter_team,
    rev.id AS reviewer_id,
    rev.email AS reviewer_email,
    r.created_at,
    r.updated_at
FROM reports r
JOIN users rep ON rep.id = r.reporter_id
LEFT JOIN users rev ON rev.id = r.reviewer_id;
