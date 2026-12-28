# CodeConnect Database (MySQL 8+)

This directory contains standalone MySQL 8+ SQL scripts matching the Spring Boot backend's JPA entities and Flyway migration (`backend/src/main/resources/db/migration/V1__initial_schema.sql`).

## Files

| File | Purpose |
|---|---|
| `schema.sql` | Creates the `codeconnect` database (`utf8mb4_unicode_ci`) and all 19 `InnoDB` tables, foreign keys, unique constraints, and indexes. |
| `seed.sql` | Inserts default snippet categories, sample tags, demo users (with placeholder BCrypt hashes), and sample content using `INSERT IGNORE`. |
| `queries.sql` | Verification and analytical queries mirroring the backend's dashboard, search, and team-leader metrics. |

## Tables (19)

1. `users`
2. `user_skills`
3. `categories`
4. `tags`
5. `snippets`
6. `snippet_tags`
7. `questions`
8. `question_tags`
9. `answers`
10. `comments`
11. `knowledge_articles`
12. `bookmarks`
13. `discussions`
14. `discussion_tags`
15. `discussion_replies`
16. `notifications`
17. `reports`
18. `activity_logs`
19. `revoked_tokens`

## Quick Setup in MySQL Workbench

1. Open **MySQL Workbench** and connect to your local MySQL 8+ server (`localhost:3306`).
2. Create a dedicated local database user (recommended instead of `root`):
   ```sql
   CREATE USER IF NOT EXISTS 'codeconnect_user'@'localhost' IDENTIFIED BY '<your_strong_password>';
   GRANT ALL PRIVILEGES ON codeconnect.* TO 'codeconnect_user'@'localhost';
   FLUSH PRIVILEGES;
   ```
3. Run `schema.sql` (**File → Open SQL Script... → Execute**).
4. *(Optional)* Run `seed.sql` to populate categories and sample records.
   - Note: For login-capable demo accounts, prefer letting the backend's `DataSeeder` create them on startup using `SEED_DEMO_DATA=true` and `DEMO_*_PASSWORD` environment variables.
5. Run `queries.sql` to verify all 19 tables, row counts, and joins.

## Backend Integration Notes

- In `backend/src/main/resources/application.yml`, Hibernate uses `ddl-auto: validate` and Flyway uses `baseline-on-migrate: true`.
- If you run `schema.sql` manually before starting the backend, Flyway automatically baselines the existing `codeconnect` schema at version `1` and Hibernate validates all 19 tables against the JPA entities.
- If you only create an empty `codeconnect` database, Flyway automatically executes `V1__initial_schema.sql` on Spring Boot startup.
