# CodeConnect MySQL 8+ Stored Procedures

`database/procedures.sql` provides three read-only stored procedures for operational reporting and MySQL Workbench inspection.

## Procedures

| Procedure | Parameters | Purpose |
|---|---|---|
| `sp_get_team_summary` | `p_team VARCHAR(100)` | Returns member, snippet, question, answer, and discussion counts for a team. |
| `sp_get_user_activity_summary` | `p_email VARCHAR(160)` | Returns a user's profile summary (without `password_hash`) and contribution counts. |
| `sp_preview_cleanup_counts` | *(none)* | Non-destructively previews expired `revoked_tokens`, old read `notifications`, and old `activity_logs`. |

## Usage

1. Load procedures by running `database/procedures.sql`.
2. Verify execution by running `database/test_procedures.sql`.
