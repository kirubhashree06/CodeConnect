-- ============================================================================
-- CodeConnect MySQL 8+ Development Seed Data
-- Safe to re-run (uses INSERT IGNORE and natural-key WHERE NOT EXISTS guards).
--
-- NOTE ON PASSWORDS:
--   For local Spring Boot startup, the backend's DataSeeder can also seed the
--   three demo accounts with BCrypt hashes from environment variables
--   (SEED_DEMO_DATA=true, DEMO_ADMIN_PASSWORD, DEMO_LEADER_PASSWORD,
--   DEMO_DEVELOPER_PASSWORD).
--   The placeholder BCrypt hashes below are non-loginable placeholders; replace
--   them with your own local BCrypt hash or let DataSeeder create the accounts.
-- ============================================================================

USE codeconnect;

-- 1. Categories (matches DataSeeder.java defaults)
INSERT IGNORE INTO categories (name, slug, description, type, color_hex) VALUES
('Frontend', 'frontend', 'React hooks, CSS patterns, accessibility, and browser APIs.', 'SNIPPET', '#8b5cf6'),
('Backend', 'backend', 'Service handlers, idempotency, REST/gRPC contracts, and queues.', 'SNIPPET', '#3b82f6'),
('Database', 'database', 'SQL tuning, migrations, indexing strategies, and retention queries.', 'SNIPPET', '#6366f1'),
('DevOps', 'devops', 'Dockerfiles, Kubernetes manifests, CI pipelines, and rollout scripts.', 'SNIPPET', '#38bdf8'),
('Security', 'security', 'Input sanitization, rate limiting, secret hygiene, and auth patterns.', 'SNIPPET', '#a855f7'),
('Performance', 'performance', 'Caching, concurrency caps, profiling, and bundle optimizations.', 'SNIPPET', '#60a5fa'),
('Networking', 'networking', 'Fetch retries, timeouts, backoff strategies, and HTTP headers.', 'SNIPPET', '#818cf8'),
('Observability', 'observability', 'Structured logging, trace propagation, and metrics conventions.', 'SNIPPET', '#7c3aed');

-- 2. Demo Users (matches DataSeeder.java)
INSERT IGNORE INTO users (
    employee_id, name, email, password_hash, role, department, team,
    designation, avatar_tint, joined_date, status, location
) VALUES
(
    'CC-1002', 'Kirubhashree S', 'admin@codeconnect.com',
    '$2a$10$REPLACE_WITH_LOCAL_BCRYPT_HASH_FOR_ADMIN_ACCOUNT_000000',
    'ADMIN', 'Engineering Enablement', 'Platform Governance',
    'Principal Systems Administrator', 'bg-[#111827] text-white',
    '2020-11-18', 'ACTIVE', 'Chennai, IN'
),
(
    'CC-1008', 'Saajid V', 'leader@codeconnect.com',
    '$2a$10$REPLACE_WITH_LOCAL_BCRYPT_HASH_FOR_LEADER_ACCOUNT_00000',
    'TEAM_LEADER', 'Core Platform', 'Frontend Architecture',
    'Engineering Team Lead', 'bg-violet-600 text-white',
    '2021-07-05', 'ACTIVE', 'Chennai, IN'
),
(
    'CC-1042', 'Kavitha S', 'developer@codeconnect.com',
    '$2a$10$REPLACE_WITH_LOCAL_BCRYPT_HASH_FOR_DEVELOPER_ACCOUNT_00',
    'DEVELOPER', 'Core Platform', 'Frontend Architecture',
    'Senior Software Engineer', 'bg-blue-600 text-white',
    '2023-03-14', 'ACTIVE', 'Bengaluru, IN'
);

-- 3. User Skills
INSERT IGNORE INTO user_skills (user_id, skill)
SELECT id, 'Security' FROM users WHERE email = 'admin@codeconnect.com'
UNION ALL SELECT id, 'IAM' FROM users WHERE email = 'admin@codeconnect.com'
UNION ALL SELECT id, 'Terraform' FROM users WHERE email = 'admin@codeconnect.com'
UNION ALL SELECT id, 'Linux' FROM users WHERE email = 'admin@codeconnect.com'
UNION ALL SELECT id, 'Python' FROM users WHERE email = 'admin@codeconnect.com'
UNION ALL SELECT id, 'Compliance' FROM users WHERE email = 'admin@codeconnect.com'
UNION ALL SELECT id, 'System Design' FROM users WHERE email = 'leader@codeconnect.com'
UNION ALL SELECT id, 'TypeScript' FROM users WHERE email = 'leader@codeconnect.com'
UNION ALL SELECT id, 'Go' FROM users WHERE email = 'leader@codeconnect.com'
UNION ALL SELECT id, 'Kubernetes' FROM users WHERE email = 'leader@codeconnect.com'
UNION ALL SELECT id, 'CI/CD' FROM users WHERE email = 'leader@codeconnect.com'
UNION ALL SELECT id, 'Observability' FROM users WHERE email = 'leader@codeconnect.com'
UNION ALL SELECT id, 'TypeScript' FROM users WHERE email = 'developer@codeconnect.com'
UNION ALL SELECT id, 'React' FROM users WHERE email = 'developer@codeconnect.com'
UNION ALL SELECT id, 'Node.js' FROM users WHERE email = 'developer@codeconnect.com'
UNION ALL SELECT id, 'GraphQL' FROM users WHERE email = 'developer@codeconnect.com'
UNION ALL SELECT id, 'MySQL' FROM users WHERE email = 'developer@codeconnect.com'
UNION ALL SELECT id, 'Tailwind CSS' FROM users WHERE email = 'developer@codeconnect.com';

-- 4. Tags
INSERT IGNORE INTO tags (name, slug, description) VALUES
('react', 'react', 'React components, hooks, and rendering patterns'),
('typescript', 'typescript', 'TypeScript types, generics, and strictness'),
('spring-boot', 'spring-boot', 'Spring Boot REST services and configuration'),
('mysql', 'mysql', 'MySQL 8+ queries, indexing, and migrations'),
('jwt', 'jwt', 'JSON Web Token authentication and revocation'),
('docker', 'docker', 'Containerization and multi-stage builds');

-- 5. Sample Snippets (natural-key guarded, no hardcoded IDs)
INSERT INTO snippets (
    title, language, category_id, author_id, description, explanation,
    code, sample_input, sample_output, views, likes, status
)
SELECT
    'Debounced React Search Hook',
    'TypeScript',
    (SELECT id FROM categories WHERE slug = 'frontend' LIMIT 1),
    (SELECT id FROM users WHERE email = 'developer@codeconnect.com' LIMIT 1),
    'Custom React hook to debounce rapid search input updates.',
    'Delays state propagation until the user pauses typing for the specified delay.',
    'import { useEffect, useState } from "react";\n\nexport function useDebounce<T>(value: T, delayMs = 300): T {\n  const [debounced, setDebounced] = useState(value);\n  useEffect(() => {\n    const timer = setTimeout(() => setDebounced(value), delayMs);\n    return () => clearTimeout(timer);\n  }, [value, delayMs]);\n  return debounced;\n}',
    'useDebounce("react", 300)',
    '"react" (after 300ms idle)',
    42,
    9,
    'PUBLISHED'
WHERE EXISTS (SELECT 1 FROM users WHERE email = 'developer@codeconnect.com')
  AND NOT EXISTS (SELECT 1 FROM snippets WHERE title = 'Debounced React Search Hook');

INSERT INTO snippets (
    title, language, category_id, author_id, description, explanation,
    code, sample_input, sample_output, views, likes, status
)
SELECT
    'MySQL Composite Index for Filtered Pagination',
    'SQL',
    (SELECT id FROM categories WHERE slug = 'database' LIMIT 1),
    (SELECT id FROM users WHERE email = 'leader@codeconnect.com' LIMIT 1),
    'Keyset pagination query avoiding OFFSET scan overhead on large tables.',
    'Uses (status, created_at, id) ordering so MySQL can satisfy the filter and sort from the index.',
    'SELECT id, title, created_at\nFROM snippets\nWHERE status = ''PUBLISHED''\n  AND created_at < ''2026-01-01 00:00:00''\nORDER BY created_at DESC, id DESC\nLIMIT 20;',
    'status = PUBLISHED, cursor = 2026-01-01',
    'Top 20 published snippets before cursor',
    28,
    6,
    'PUBLISHED'
WHERE EXISTS (SELECT 1 FROM users WHERE email = 'leader@codeconnect.com')
  AND NOT EXISTS (SELECT 1 FROM snippets WHERE title = 'MySQL Composite Index for Filtered Pagination');

INSERT IGNORE INTO snippet_tags (snippet_id, tag_id)
SELECT s.id, t.id
FROM snippets s
JOIN tags t ON t.slug IN ('react', 'typescript')
WHERE s.title = 'Debounced React Search Hook'
UNION ALL
SELECT s.id, t.id
FROM snippets s
JOIN tags t ON t.slug = 'mysql'
WHERE s.title = 'MySQL Composite Index for Filtered Pagination';

-- 6. Sample Question & Answer
INSERT INTO questions (
    title, description, technology, error_message, author_id, views, likes, status
)
SELECT
    'How does Flyway handle an already-populated MySQL schema?',
    'If schema.sql was executed manually in MySQL Workbench before starting Spring Boot, will Flyway fail on V1__initial_schema.sql?',
    'Spring Boot / Flyway',
    'Found non-empty schema(s) `codeconnect` but no schema history table',
    (SELECT id FROM users WHERE email = 'developer@codeconnect.com' LIMIT 1),
    19,
    4,
    'ANSWERED'
WHERE EXISTS (SELECT 1 FROM users WHERE email = 'developer@codeconnect.com')
  AND NOT EXISTS (SELECT 1 FROM questions WHERE title = 'How does Flyway handle an already-populated MySQL schema?');

INSERT IGNORE INTO question_tags (question_id, tag_id)
SELECT q.id, t.id
FROM questions q
JOIN tags t ON t.slug IN ('spring-boot', 'mysql')
WHERE q.title = 'How does Flyway handle an already-populated MySQL schema?';

INSERT INTO answers (
    question_id, author_id, content, helpful_votes, is_accepted
)
SELECT
    q.id,
    u.id,
    'application.yml sets spring.flyway.baseline-on-migrate=true, so Flyway creates flyway_schema_history and baselines at version 1 automatically.',
    5,
    TRUE
FROM questions q
JOIN users u ON u.email = 'leader@codeconnect.com'
WHERE q.title = 'How does Flyway handle an already-populated MySQL schema?'
  AND NOT EXISTS (
      SELECT 1 FROM answers a WHERE a.question_id = q.id AND a.author_id = u.id
  );

-- 7. Sample Discussion & Reply
INSERT INTO discussions (
    title, channel, author_id, content, views, likes
)
SELECT
    'API & Database Integration Checklist',
    'architecture',
    (SELECT id FROM users WHERE email = 'leader@codeconnect.com' LIMIT 1),
    'Sharing the checklist for connecting the React frontend to the Spring Boot + MySQL backend.',
    15,
    3
WHERE EXISTS (SELECT 1 FROM users WHERE email = 'leader@codeconnect.com')
  AND NOT EXISTS (SELECT 1 FROM discussions WHERE title = 'API & Database Integration Checklist');

INSERT IGNORE INTO discussion_tags (discussion_id, tag_id)
SELECT d.id, t.id
FROM discussions d
JOIN tags t ON t.slug IN ('spring-boot', 'mysql')
WHERE d.title = 'API & Database Integration Checklist';

INSERT INTO discussion_replies (
    discussion_id, author_id, content, likes
)
SELECT
    d.id,
    u.id,
    'Confirmed: ensure JWT_SECRET and DB_PASSWORD are set in local environment variables before starting Maven.',
    2
FROM discussions d
JOIN users u ON u.email = 'admin@codeconnect.com'
WHERE d.title = 'API & Database Integration Checklist'
  AND NOT EXISTS (
      SELECT 1 FROM discussion_replies r WHERE r.discussion_id = d.id AND r.author_id = u.id
  );

-- 8. Sample Knowledge Article
INSERT INTO knowledge_articles (
    title, category_id, author_id, summary, content, read_time, views
)
SELECT
    'MySQL 8+ Indexing & Flyway Conventions for CodeConnect',
    (SELECT id FROM categories WHERE slug = 'database' LIMIT 1),
    (SELECT id FROM users WHERE email = 'admin@codeconnect.com' LIMIT 1),
    'Guidelines for utf8mb4_unicode_ci tables, InnoDB foreign keys, and Flyway baseline migrations.',
    'All CodeConnect tables use InnoDB with utf8mb4_unicode_ci. Schema changes must be versioned in Flyway and validated with Hibernate ddl-auto: validate.',
    '4 min read',
    12
WHERE EXISTS (SELECT 1 FROM users WHERE email = 'admin@codeconnect.com')
  AND NOT EXISTS (SELECT 1 FROM knowledge_articles WHERE title = 'MySQL 8+ Indexing & Flyway Conventions for CodeConnect');

-- 9. Sample Comment & Bookmark (polymorphic target_type + target_id)
INSERT INTO comments (target_type, target_id, author_id, content)
SELECT
    'SNIPPET',
    s.id,
    u.id,
    'Clean hook implementation — works nicely with React 18 strict mode.'
FROM snippets s
JOIN users u ON u.email = 'leader@codeconnect.com'
WHERE s.title = 'Debounced React Search Hook'
  AND NOT EXISTS (
      SELECT 1 FROM comments c
      WHERE c.target_type = 'SNIPPET' AND c.target_id = s.id AND c.author_id = u.id
  );

INSERT IGNORE INTO bookmarks (user_id, target_type, target_id)
SELECT u.id, 'SNIPPET', s.id
FROM users u
JOIN snippets s ON s.title = 'MySQL Composite Index for Filtered Pagination'
WHERE u.email = 'developer@codeconnect.com';

-- 10. Additional Tags & Snippets (Backend & Security)
INSERT IGNORE INTO tags (name, slug, description) VALUES
('java', 'java', 'Java 17+ records, streams, and concurrency'),
('security', 'security', 'Authentication, hashing, and input validation'),
('kubernetes', 'kubernetes', 'Deployments, readiness probes, and resource limits');

INSERT INTO snippets (
    title, language, category_id, author_id, description, explanation,
    code, sample_input, sample_output, views, likes, status
)
SELECT
    'Spring Boot Global Exception Handler Pattern',
    'Java',
    (SELECT id FROM categories WHERE slug = 'backend' LIMIT 1),
    (SELECT id FROM users WHERE email = 'leader@codeconnect.com' LIMIT 1),
    'Centralized @RestControllerAdvice error response mapping.',
    'Maps domain exceptions to consistent JSON error payloads without leaking stack traces.',
    '@RestControllerAdvice\npublic class GlobalExceptionHandler {\n    @ExceptionHandler(ResourceNotFoundException.class)\n    public ResponseEntity<ApiError> handleNotFound(ResourceNotFoundException ex) {\n        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiError.of(404, ex.getMessage()));\n    }\n}',
    'ResourceNotFoundException("Snippet not found")',
    'HTTP 404 { status: 404, message: "Snippet not found" }',
    35,
    8,
    'PUBLISHED'
WHERE EXISTS (SELECT 1 FROM users WHERE email = 'leader@codeconnect.com')
  AND NOT EXISTS (SELECT 1 FROM snippets WHERE title = 'Spring Boot Global Exception Handler Pattern');

INSERT INTO snippets (
    title, language, category_id, author_id, description, explanation,
    code, sample_input, sample_output, views, likes, status
)
SELECT
    'SHA-256 Token Hashing Helper',
    'Java',
    (SELECT id FROM categories WHERE slug = 'security' LIMIT 1),
    (SELECT id FROM users WHERE email = 'admin@codeconnect.com' LIMIT 1),
    'Hashes JWTs before storing them in revoked_tokens.',
    'Avoids persisting raw bearer tokens in the database while enabling fast unique-index lookups.',
    'MessageDigest digest = MessageDigest.getInstance("SHA-256");\nbyte[] hash = digest.digest(token.getBytes(StandardCharsets.UTF_8));',
    'rawJwtToken',
    '64-char hex SHA-256 digest',
    31,
    7,
    'PUBLISHED'
WHERE EXISTS (SELECT 1 FROM users WHERE email = 'admin@codeconnect.com')
  AND NOT EXISTS (SELECT 1 FROM snippets WHERE title = 'SHA-256 Token Hashing Helper');

INSERT IGNORE INTO snippet_tags (snippet_id, tag_id)
SELECT s.id, t.id
FROM snippets s
JOIN tags t ON t.slug IN ('java', 'spring-boot')
WHERE s.title = 'Spring Boot Global Exception Handler Pattern'
UNION ALL
SELECT s.id, t.id
FROM snippets s
JOIN tags t ON t.slug IN ('java', 'security', 'jwt')
WHERE s.title = 'SHA-256 Token Hashing Helper';

-- 11. Additional Open Question
INSERT INTO questions (
    title, description, technology, error_message, author_id, views, likes, status
)
SELECT
    'Recommended HikariCP pool size for local MySQL 8 development?',
    'What maximum-pool-size and connection-timeout settings work best with MySQL 8.0 default max_connections?',
    'MySQL / HikariCP',
    NULL,
    (SELECT id FROM users WHERE email = 'developer@codeconnect.com' LIMIT 1),
    11,
    2,
    'OPEN'
WHERE EXISTS (SELECT 1 FROM users WHERE email = 'developer@codeconnect.com')
  AND NOT EXISTS (SELECT 1 FROM questions WHERE title = 'Recommended HikariCP pool size for local MySQL 8 development?');

INSERT IGNORE INTO question_tags (question_id, tag_id)
SELECT q.id, t.id
FROM questions q
JOIN tags t ON t.slug IN ('mysql', 'spring-boot')
WHERE q.title = 'Recommended HikariCP pool size for local MySQL 8 development?';

-- 12. Sample Notification, Report, and Activity Log
INSERT INTO notifications (
    recipient_id, actor_id, type, title, message, target_path, is_read
)
SELECT
    dev.id,
    ldr.id,
    'ANSWER',
    'New accepted answer on your question',
    'Saajid V answered: How does Flyway handle an already-populated MySQL schema?',
    '/questions/1',
    FALSE
FROM users dev
JOIN users ldr ON ldr.email = 'leader@codeconnect.com'
WHERE dev.email = 'developer@codeconnect.com'
  AND NOT EXISTS (
      SELECT 1 FROM notifications n
      WHERE n.recipient_id = dev.id AND n.title = 'New accepted answer on your question'
  );

INSERT INTO reports (
    content_type, content_id, content_title, reporter_id, reviewer_id, reason, status, notes
)
SELECT
    'SNIPPET',
    s.id,
    s.title,
    dev.id,
    adm.id,
    'Sample moderation audit check for documentation review.',
    'RESOLVED',
    'Verified clean during initial database seed review.'
FROM snippets s
JOIN users dev ON dev.email = 'developer@codeconnect.com'
JOIN users adm ON adm.email = 'admin@codeconnect.com'
WHERE s.title = 'Debounced React Search Hook'
  AND NOT EXISTS (
      SELECT 1 FROM reports r
      WHERE r.content_type = 'SNIPPET' AND r.content_id = s.id AND r.reporter_id = dev.id
  );

INSERT INTO activity_logs (user_id, action, target_type, target_id, details)
SELECT
    adm.id,
    'SEED_INITIALIZED',
    'SYSTEM',
    NULL,
    'Verified initial MySQL 8.0 seed data and categories.'
FROM users adm
WHERE adm.email = 'admin@codeconnect.com'
  AND NOT EXISTS (
      SELECT 1 FROM activity_logs al WHERE al.action = 'SEED_INITIALIZED' AND al.user_id = adm.id
  );
