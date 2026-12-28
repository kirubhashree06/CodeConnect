-- ============================================================================
-- CodeConnect MySQL 8+ Privacy-Safe JSON Export Queries
-- Read-only: excludes password_hash, email, employee_id, revoked_tokens,
-- notifications, reports, and activity_logs.
-- ============================================================================

USE codeconnect;

-- 1. Export Categories as JSON Array
SELECT JSON_ARRAYAGG(
    JSON_OBJECT(
        'id', c.id,
        'name', c.name,
        'slug', c.slug,
        'description', c.description,
        'type', c.type,
        'colorHex', c.color_hex
    )
) AS categories_json
FROM categories c;

-- 2. Export Published Snippets as JSON Array (display names & teams only)
SELECT JSON_ARRAYAGG(
    JSON_OBJECT(
        'id', s.id,
        'title', s.title,
        'language', s.language,
        'category', COALESCE(c.name, 'Uncategorized'),
        'authorName', u.name,
        'authorTeam', u.team,
        'views', s.views,
        'likes', s.likes,
        'createdAt', DATE_FORMAT(s.created_at, '%Y-%m-%dT%H:%i:%sZ')
    )
) AS published_snippets_json
FROM snippets s
LEFT JOIN categories c ON c.id = s.category_id
JOIN users u ON u.id = s.author_id
WHERE s.status = 'PUBLISHED';

-- 3. Export Questions with Answer Counts as JSON Array
SELECT JSON_ARRAYAGG(
    JSON_OBJECT(
        'id', q.id,
        'title', q.title,
        'technology', q.technology,
        'status', q.status,
        'authorName', u.name,
        'authorTeam', u.team,
        'answerCount', (SELECT COUNT(*) FROM answers a WHERE a.question_id = q.id),
        'views', q.views,
        'likes', q.likes,
        'createdAt', DATE_FORMAT(q.created_at, '%Y-%m-%dT%H:%i:%sZ')
    )
) AS questions_json
FROM questions q
JOIN users u ON u.id = q.author_id;
