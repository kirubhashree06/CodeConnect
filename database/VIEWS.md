# CodeConnect Read-Only SQL Views

`database/views.sql` defines four `CREATE OR REPLACE VIEW` read models for reporting and MySQL Workbench inspection without altering any base tables or JPA entities.

## Views

| View | Base Tables | Purpose |
|---|---|---|
| `vw_published_snippets_summary` | `snippets`, `categories`, `users`, `snippet_tags`, `tags` | Published snippets with category, author, team, and aggregated tags. |
| `vw_question_resolution_summary` | `questions`, `users`, `answers` | Questions with total answer counts and accepted answer counts. |
| `vw_team_contribution_summary` | `users`, `snippets`, `questions`, `answers`, `discussions` | Team-level member and contribution counts. |
| `vw_moderation_queue` | `reports`, `users` | Moderation reports with reporter and reviewer details. |

## Verification

1. Execute `database/views.sql` in MySQL Workbench or `mysql.exe`.
2. Execute `database/test_views.sql` to verify all 4 views in `information_schema.views` and inspect sample output.
