# CodeConnect Database Relationships (MySQL 8+)

This document details all **19 application tables**, **24 foreign keys**, `ON DELETE` behaviors, many-to-many join tables, and polymorphic associations in the `codeconnect` schema.

## 1. Foreign Key Reference Matrix (24 Foreign Keys)

| Child Table | FK Column | Parent Table | Parent Column | `ON DELETE` Rule | Purpose |
|---|---|---|---|---|---|
| `user_skills` | `user_id` | `users` | `id` | `CASCADE` | User skill tags (`@ElementCollection`) |
| `snippets` | `category_id` | `categories` | `id` | `SET NULL` | Optional snippet category |
| `snippets` | `author_id` | `users` | `id` | `RESTRICT` | Snippet author |
| `snippet_tags` | `snippet_id` | `snippets` | `id` | `CASCADE` | M:N snippet ↔ tag |
| `snippet_tags` | `tag_id` | `tags` | `id` | `CASCADE` | M:N snippet ↔ tag |
| `questions` | `author_id` | `users` | `id` | `RESTRICT` | Question author |
| `question_tags` | `question_id` | `questions` | `id` | `CASCADE` | M:N question ↔ tag |
| `question_tags` | `tag_id` | `tags` | `id` | `CASCADE` | M:N question ↔ tag |
| `answers` | `question_id` | `questions` | `id` | `CASCADE` | Parent question |
| `answers` | `author_id` | `users` | `id` | `RESTRICT` | Answer author |
| `comments` | `author_id` | `users` | `id` | `RESTRICT` | Comment author |
| `knowledge_articles` | `category_id` | `categories` | `id` | `SET NULL` | Optional article category |
| `knowledge_articles` | `author_id` | `users` | `id` | `RESTRICT` | Article author |
| `bookmarks` | `user_id` | `users` | `id` | `CASCADE` | Bookmark owner |
| `discussions` | `author_id` | `users` | `id` | `RESTRICT` | Discussion starter |
| `discussion_tags` | `discussion_id` | `discussions` | `id` | `CASCADE` | M:N discussion ↔ tag |
| `discussion_tags` | `tag_id` | `tags` | `id` | `CASCADE` | M:N discussion ↔ tag |
| `discussion_replies` | `discussion_id` | `discussions` | `id` | `CASCADE` | Parent discussion |
| `discussion_replies` | `author_id` | `users` | `id` | `RESTRICT` | Reply author |
| `notifications` | `recipient_id` | `users` | `id` | `CASCADE` | Notification recipient |
| `notifications` | `actor_id` | `users` | `id` | `SET NULL` | Optional triggering user |
| `reports` | `reporter_id` | `users` | `id` | `RESTRICT` | Reporting user |
| `reports` | `reviewer_id` | `users` | `id` | `SET NULL` | Reviewing admin/leader |
| `activity_logs` | `user_id` | `users` | `id` | `RESTRICT` | Acting user |

## 2. Deletion Semantics

- **`RESTRICT` on content authors**: Users who have authored snippets, questions, answers, comments, discussions, replies, articles, reports, or activity logs cannot be hard-deleted while their content exists. The platform deactivates users via `users.status = 'INACTIVE'` instead.
- **`CASCADE` on child collections & join tables**: Deleting a `question` deletes its `answers` and `question_tags`; deleting a `discussion` deletes its `discussion_replies` and `discussion_tags`; deleting a `user` removes their `user_skills`, `bookmarks`, and received `notifications`.
- **`SET NULL` on optional references**: Deleting a `category` sets `snippets.category_id` and `knowledge_articles.category_id` to `NULL`; deleting an actor/reviewer sets `notifications.actor_id` or `reports.reviewer_id` to `NULL`.

## 3. Polymorphic Associations (No DB-Level FK)

| Table | Discriminator | Target ID | Allowed `ContentType` Values |
|---|---|---|---|
| `comments` | `target_type` | `target_id` | `SNIPPET`, `QUESTION`, `ANSWER`, `DISCUSSION`, `ARTICLE` |
| `bookmarks` | `target_type` | `target_id` | `SNIPPET`, `QUESTION`, `ANSWER`, `DISCUSSION`, `ARTICLE` (unique per `user_id, target_type, target_id`) |
| `reports` | `content_type` | `content_id` | `SNIPPET`, `QUESTION`, `ANSWER`, `DISCUSSION`, `ARTICLE` |

Use `database/integrity_checks.sql` to audit polymorphic targets for orphaned references.
