-- ============================================================================
-- CodeConnect MySQL 8+ Development Seed Data
-- Safe to re-run (uses INSERT IGNORE).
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

-- 5. Sample Snippets
INSERT IGNORE INTO snippets (
    id, title, language, category_id, author_id, description, explanation,
    code, sample_input, sample_output, views, likes, status
)
SELECT
    1,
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
WHERE EXISTS (SELECT 1 FROM users WHERE email = 'developer@codeconnect.com');

INSERT IGNORE INTO snippets (
    id, title, language, category_id, author_id, description, explanation,
    code, sample_input, sample_output, views, likes, status
)
SELECT
    2,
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
WHERE EXISTS (SELECT 1 FROM users WHERE email = 'leader@codeconnect.com');

INSERT IGNORE INTO snippet_tags (snippet_id, tag_id)
SELECT 1, id FROM tags WHERE slug IN ('react', 'typescript')
UNION ALL
SELECT 2, id FROM tags WHERE slug = 'mysql';

-- 6. Sample Question & Answer
INSERT IGNORE INTO questions (
    id, title, description, technology, error_message, author_id, views, likes, status
)
SELECT
    1,
    'How does Flyway handle an already-populated MySQL schema?',
    'If schema.sql was executed manually in MySQL Workbench before starting Spring Boot, will Flyway fail on V1__initial_schema.sql?',
    'Spring Boot / Flyway',
    'Found non-empty schema(s) `codeconnect` but no schema history table',
    (SELECT id FROM users WHERE email = 'developer@codeconnect.com' LIMIT 1),
    19,
    4,
    'ANSWERED'
WHERE EXISTS (SELECT 1 FROM users WHERE email = 'developer@codeconnect.com');

INSERT IGNORE INTO question_tags (question_id, tag_id)
SELECT 1, id FROM tags WHERE slug IN ('spring-boot', 'mysql');

INSERT IGNORE INTO answers (
    id, question_id, author_id, content, helpful_votes, is_accepted
)
SELECT
    1,
    1,
    (SELECT id FROM users WHERE email = 'leader@codeconnect.com' LIMIT 1),
    'application.yml sets spring.flyway.baseline-on-migrate=true, so Flyway creates flyway_schema_history and baselines at version 1 automatically.',
    5,
    TRUE
WHERE EXISTS (SELECT 1 FROM users WHERE email = 'leader@codeconnect.com');

-- 7. Sample Discussion & Reply
INSERT IGNORE INTO discussions (
    id, title, channel, author_id, content, views, likes
)
SELECT
    1,
    'API & Database Integration Checklist',
    'architecture',
    (SELECT id FROM users WHERE email = 'leader@codeconnect.com' LIMIT 1),
    'Sharing the checklist for connecting the React frontend to the Spring Boot + MySQL backend.',
    15,
    3
WHERE EXISTS (SELECT 1 FROM users WHERE email = 'leader@codeconnect.com');

INSERT IGNORE INTO discussion_tags (discussion_id, tag_id)
SELECT 1, id FROM tags WHERE slug IN ('spring-boot', 'mysql');

INSERT IGNORE INTO discussion_replies (
    id, discussion_id, author_id, content, likes
)
SELECT
    1,
    1,
    (SELECT id FROM users WHERE email = 'admin@codeconnect.com' LIMIT 1),
    'Confirmed: ensure JWT_SECRET and DB_PASSWORD are set in local environment variables before starting Maven.',
    2
WHERE EXISTS (SELECT 1 FROM users WHERE email = 'admin@codeconnect.com');
