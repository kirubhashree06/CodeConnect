-- ============================================================================
-- CodeConnect Database Integrity & Data Consistency Checks (MySQL 8+)
-- Every check returns 0 rows (or 0 count) on a healthy, consistent database.
-- ============================================================================

USE codeconnect;

-- 1. Engine & Collation Audit (all application tables must be InnoDB + utf8mb4_unicode_ci)
SELECT table_name, engine, table_collation
FROM information_schema.tables
WHERE table_schema = 'codeconnect'
  AND table_name <> 'flyway_schema_history'
  AND (engine <> 'InnoDB' OR table_collation <> 'utf8mb4_unicode_ci');

-- 2. Enum Integrity Checks (must match backend Java enums)
SELECT 'users.role' AS check_name, COUNT(*) AS invalid_count
FROM users
WHERE role NOT IN ('ADMIN', 'TEAM_LEADER', 'DEVELOPER')
UNION ALL
SELECT 'users.status', COUNT(*)
FROM users
WHERE status NOT IN ('ACTIVE', 'INACTIVE')
UNION ALL
SELECT 'categories.type', COUNT(*)
FROM categories
WHERE type NOT IN ('SNIPPET', 'LANGUAGE', 'TOPIC')
UNION ALL
SELECT 'snippets.status', COUNT(*)
FROM snippets
WHERE status NOT IN ('PUBLISHED', 'DRAFT', 'FLAGGED')
UNION ALL
SELECT 'questions.status', COUNT(*)
FROM questions
WHERE status NOT IN ('OPEN', 'ANSWERED', 'FLAGGED')
UNION ALL
SELECT 'reports.status', COUNT(*)
FROM reports
WHERE status NOT IN ('PENDING', 'REVIEWED', 'RESOLVED', 'DISMISSED')
UNION ALL
SELECT 'notifications.type', COUNT(*)
FROM notifications
WHERE type NOT IN ('ANSWER', 'COMMENT', 'LIKE', 'BOOKMARK', 'TEAM', 'ANNOUNCEMENT');

-- 3. Polymorphic Orphan Checks: Comments
SELECT c.id AS orphan_comment_id, c.target_type, c.target_id
FROM comments c
WHERE (c.target_type = 'SNIPPET' AND NOT EXISTS (SELECT 1 FROM snippets s WHERE s.id = c.target_id))
   OR (c.target_type = 'QUESTION' AND NOT EXISTS (SELECT 1 FROM questions q WHERE q.id = c.target_id))
   OR (c.target_type = 'ANSWER' AND NOT EXISTS (SELECT 1 FROM answers a WHERE a.id = c.target_id))
   OR (c.target_type = 'DISCUSSION' AND NOT EXISTS (SELECT 1 FROM discussions d WHERE d.id = c.target_id))
   OR (c.target_type = 'ARTICLE' AND NOT EXISTS (SELECT 1 FROM knowledge_articles ka WHERE ka.id = c.target_id))
   OR c.target_type NOT IN ('SNIPPET', 'QUESTION', 'ANSWER', 'DISCUSSION', 'ARTICLE');

-- 4. Polymorphic Orphan Checks: Bookmarks
SELECT b.id AS orphan_bookmark_id, b.target_type, b.target_id
FROM bookmarks b
WHERE (b.target_type = 'SNIPPET' AND NOT EXISTS (SELECT 1 FROM snippets s WHERE s.id = b.target_id))
   OR (b.target_type = 'QUESTION' AND NOT EXISTS (SELECT 1 FROM questions q WHERE q.id = b.target_id))
   OR (b.target_type = 'ANSWER' AND NOT EXISTS (SELECT 1 FROM answers a WHERE a.id = b.target_id))
   OR (b.target_type = 'DISCUSSION' AND NOT EXISTS (SELECT 1 FROM discussions d WHERE d.id = b.target_id))
   OR (b.target_type = 'ARTICLE' AND NOT EXISTS (SELECT 1 FROM knowledge_articles ka WHERE ka.id = b.target_id))
   OR b.target_type NOT IN ('SNIPPET', 'QUESTION', 'ANSWER', 'DISCUSSION', 'ARTICLE');

-- 5. Question / Accepted-Answer State Consistency
SELECT q.id AS answered_question_without_accepted_answer, q.title
FROM questions q
WHERE q.status = 'ANSWERED'
  AND NOT EXISTS (
      SELECT 1 FROM answers a WHERE a.question_id = q.id AND a.is_accepted = TRUE
  );

SELECT q.id AS open_question_with_accepted_answer, q.title, q.status
FROM questions q
WHERE q.status <> 'ANSWERED'
  AND EXISTS (
      SELECT 1 FROM answers a WHERE a.question_id = q.id AND a.is_accepted = TRUE
  );

-- 6. Negative Counter Sanity Checks
SELECT 'snippets' AS table_name, COUNT(*) AS negative_counter_rows
FROM snippets WHERE views < 0 OR likes < 0
UNION ALL
SELECT 'questions', COUNT(*) FROM questions WHERE views < 0 OR likes < 0
UNION ALL
SELECT 'answers', COUNT(*) FROM answers WHERE helpful_votes < 0
UNION ALL
SELECT 'discussions', COUNT(*) FROM discussions WHERE views < 0 OR likes < 0
UNION ALL
SELECT 'discussion_replies', COUNT(*) FROM discussion_replies WHERE likes < 0
UNION ALL
SELECT 'knowledge_articles', COUNT(*) FROM knowledge_articles WHERE views < 0;
