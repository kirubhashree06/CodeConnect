# CodeConnect MySQL 8+ Data Dictionary

Complete reference for all **19 application tables** in `codeconnect` (matching `backend/src/main/resources/db/migration/V1__initial_schema.sql`).

## Enum Values

| Column(s) | Allowed Values |
|---|---|
| `users.role` | `ADMIN`, `TEAM_LEADER`, `DEVELOPER` |
| `users.status` | `ACTIVE`, `INACTIVE` |
| `categories.type` | `SNIPPET`, `LANGUAGE`, `TOPIC` |
| `snippets.status` | `PUBLISHED`, `DRAFT`, `FLAGGED` |
| `questions.status` | `OPEN`, `ANSWERED`, `FLAGGED` |
| `comments.target_type`, `bookmarks.target_type`, `reports.content_type` | `SNIPPET`, `QUESTION`, `ANSWER`, `DISCUSSION`, `ARTICLE` |
| `notifications.type` | `ANSWER`, `COMMENT`, `LIKE`, `BOOKMARK`, `TEAM`, `ANNOUNCEMENT` |
| `reports.status` | `PENDING`, `REVIEWED`, `RESOLVED`, `DISMISSED` |

## Core Tables Summary

1. **`users`**: `id` (PK), `employee_id` (UQ, `VARCHAR(32)`), `name`, `email` (UQ, `VARCHAR(160)`), `password_hash`, `role`, `department`, `team`, `designation`, `avatar_url`, `avatar_tint`, `joined_date` (`DATE`), `status` (`ACTIVE`), `bio`, `location`, `notif_*` (6 `BOOLEAN` flags), `created_at`, `updated_at`.
2. **`user_skills`**: `(user_id, skill)` composite PK, `user_id` FK → `users.id` (`CASCADE`).
3. **`categories`**: `id` (PK), `name` (UQ), `slug` (UQ), `description`, `type` (`SNIPPET`), `color_hex` (`#3B82F6`), `created_at`, `updated_at`.
4. **`tags`**: `id` (PK), `name` (UQ), `slug` (UQ), `description`, `created_at`.
5. **`snippets`**: `id` (PK), `title`, `language`, `category_id` (FK → `categories.id` `SET NULL`), `author_id` (FK → `users.id` `RESTRICT`), `description`, `explanation`, `code` (`LONGTEXT`), `sample_input`, `sample_output`, `views` (`0`), `likes` (`0`), `status` (`PUBLISHED`), `created_at`, `updated_at`.
6. **`snippet_tags`**: `(snippet_id, tag_id)` composite PK, FKs → `snippets.id`, `tags.id` (`CASCADE`).
7. **`questions`**: `id` (PK), `title`, `description`, `technology`, `error_message`, `code_example` (`LONGTEXT`), `code_language`, `author_id` (FK → `users.id` `RESTRICT`), `views` (`0`), `likes` (`0`), `status` (`OPEN`), `created_at`, `updated_at`.
8. **`question_tags`**: `(question_id, tag_id)` composite PK, FKs → `questions.id`, `tags.id` (`CASCADE`).
9. **`answers`**: `id` (PK), `question_id` (FK → `questions.id` `CASCADE`), `author_id` (FK → `users.id` `RESTRICT`), `content`, `code` (`LONGTEXT`), `language`, `helpful_votes` (`0`), `is_accepted` (`FALSE`), `created_at`, `updated_at`.
10. **`comments`**: `id` (PK), `target_type`, `target_id`, `author_id` (FK → `users.id` `RESTRICT`), `content`, `created_at`, `updated_at`.
11. **`knowledge_articles`**: `id` (PK), `title`, `category_id` (FK → `categories.id` `SET NULL`), `author_id` (FK → `users.id` `RESTRICT`), `summary`, `content` (`LONGTEXT`), `read_time`, `views` (`0`), `created_at`, `updated_at`.
12. **`bookmarks`**: `id` (PK), `user_id` (FK → `users.id` `CASCADE`), `target_type`, `target_id`, `created_at`; unique `(user_id, target_type, target_id)`.
13. **`discussions`**: `id` (PK), `title`, `channel`, `author_id` (FK → `users.id` `RESTRICT`), `content`, `views` (`0`), `likes` (`0`), `created_at`, `updated_at`.
14. **`discussion_tags`**: `(discussion_id, tag_id)` composite PK, FKs → `discussions.id`, `tags.id` (`CASCADE`).
15. **`discussion_replies`**: `id` (PK), `discussion_id` (FK → `discussions.id` `CASCADE`), `author_id` (FK → `users.id` `RESTRICT`), `content`, `likes` (`0`), `created_at`, `updated_at`.
16. **`notifications`**: `id` (PK), `recipient_id` (FK → `users.id` `CASCADE`), `actor_id` (FK → `users.id` `SET NULL`), `type`, `title`, `message`, `target_path`, `is_read` (`FALSE`), `created_at`.
17. **`reports`**: `id` (PK), `content_type`, `content_id`, `content_title`, `reporter_id` (FK → `users.id` `RESTRICT`), `reviewer_id` (FK → `users.id` `SET NULL`), `reason`, `status` (`PENDING`), `notes`, `created_at`, `updated_at`.
18. **`activity_logs`**: `id` (PK), `user_id` (FK → `users.id` `RESTRICT`), `action`, `target_type`, `target_id`, `details`, `created_at`.
19. **`revoked_tokens`**: `id` (PK), `token_hash` (UQ, `VARCHAR(64)`), `expires_at`, `revoked_at`.
