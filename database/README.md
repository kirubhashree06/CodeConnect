# CodeConnect Database (MySQL 8+)

This directory contains standalone MySQL 8+ SQL scripts matching the Spring Boot backend's JPA entities and Flyway migration (`backend/src/main/resources/db/migration/V1__initial_schema.sql`).

## Files

| File | Purpose |
|---|---|
| `schema.sql` | Idempotently creates the `codeconnect` database (`utf8mb4_unicode_ci`) and all 19 `InnoDB` tables, foreign keys, unique constraints, and indexes. |
| `indexes.sql` | Idempotently adds composite performance indexes for high-traffic filtering, sorting, and dashboard queries. |
| `seed.sql` | Idempotently inserts default snippet categories, tags, demo users (with placeholder BCrypt hashes), and sample content using natural-key lookups. |
| `queries.sql` | Core verification, schema integrity, moderation, and operational queries mirroring the backend's repositories. |
| `analytics_queries.sql` | Admin & Team Leader dashboard KPIs, category stats, top contributors, and 30-day activity trends. |
| `reporting_queries.sql` | Moderation report aging, flagged content audit, tag usage, and bookmark reports. |
| `integrity_checks.sql` | Engine/collation, enum, polymorphic orphan, and state-consistency validation queries. |
| `test_database.sql` | Automated MySQL 8+ test script verifying 19 tables, 19 PKs, 24 FKs, and transactional defaults. |
| `RELATIONSHIPS.md` | Full foreign-key matrix (`ON DELETE` rules), deletion semantics, and polymorphic association reference. |
| `BACKUP_AND_RESTORE.md` | `mysqldump` backup and PowerShell / MySQL Workbench restore workflows. |
| `TROUBLESHOOTING.md` | Common MySQL 8+, Flyway, Hibernate `validate`, and `DataSeeder` fixes. |

## Schema Overview (19 Tables)

```mermaid
erDiagram
    users ||--o{ user_skills : has
    users ||--o{ snippets : authors
    users ||--o{ questions : asks
    users ||--o{ answers : writes
    users ||--o{ comments : writes
    users ||--o{ knowledge_articles : authors
    users ||--o{ bookmarks : saves
    users ||--o{ discussions : starts
    users ||--o{ discussion_replies : posts
    users ||--o{ notifications : receives
    users ||--o{ reports : submits
    users ||--o{ activity_logs : generates

    categories ||--o{ snippets : categorizes
    categories ||--o{ knowledge_articles : categorizes

    snippets ||--o{ snippet_tags : tagged
    tags ||--o{ snippet_tags : applied_to
    questions ||--o{ question_tags : tagged
    tags ||--o{ question_tags : applied_to
    discussions ||--o{ discussion_tags : tagged
    tags ||--o{ discussion_tags : applied_to

    questions ||--o{ answers : has
    discussions ||--o{ discussion_replies : has
```

Standalone / polymorphic tables:
- `comments` (`target_type`, `target_id` → `SNIPPET`, `QUESTION`, etc.)
- `bookmarks` (`user_id`, `target_type`, `target_id`, unique per user/target)
- `revoked_tokens` (SHA-256 `token_hash` + `expires_at` for server-side JWT logout revocation)

## Quick Setup in MySQL Workbench

1. Open **MySQL Workbench** and connect to your local MySQL 8+ server (`127.0.0.1:3306`).
2. Create a dedicated local database user (recommended instead of `root`):
   ```sql
   CREATE USER IF NOT EXISTS 'codeconnect_user'@'localhost' IDENTIFIED BY '<your_strong_password>';
   GRANT ALL PRIVILEGES ON codeconnect.* TO 'codeconnect_user'@'localhost';
   FLUSH PRIVILEGES;
   ```
3. Run `schema.sql` (**File → Open SQL Script... → Execute**). It uses `CREATE TABLE IF NOT EXISTS` and is safe to re-run.
4. *(Optional)* Run `seed.sql` to populate categories, tags, and sample content.
   - **Important**: `seed.sql` uses non-loginable placeholder BCrypt hashes for demo users. For login-capable demo accounts, let the backend's `DataSeeder` create them on startup with `SEED_DEMO_DATA=true` and `DEMO_*_PASSWORD` set in `backend/.env`.
5. Run `queries.sql` to verify all 19 tables, primary/foreign keys, and data counts.

## Flyway & Backend Integration Notes

- In `backend/src/main/resources/application.yml`, Hibernate uses `ddl-auto: validate` and Flyway uses `baseline-on-migrate: true`.
- **Manual `schema.sql` first**: Flyway automatically baselines the existing `codeconnect` schema at version `1` (`flyway_schema_history`), and Hibernate validates all 19 tables against the JPA entities.
- **Empty `codeconnect` database**: Flyway automatically executes `V1__initial_schema.sql` on Spring Boot startup.
- **Local verification checklist**:
  1. `19` application tables exist in `codeconnect` (`InnoDB`, `utf8mb4_unicode_ci`).
  2. `19` `PRIMARY KEY` constraints and `24` `FOREIGN KEY` constraints are present.
  3. Backend starts cleanly (`mvn spring-boot:run`) without Flyway or Hibernate validation errors.
