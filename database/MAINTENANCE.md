# CodeConnect Database Maintenance & Retention Guide

Operational housekeeping procedures for the `codeconnect` MySQL 8+ database.

## 1. Non-Destructive Audit (`database/maintenance.sql`)

Run `database/maintenance.sql` in MySQL Workbench or via `mysql.exe` to inspect:
- **Table & Index Storage**: Data and index sizes in MB across all tables.
- **Expired `revoked_tokens`**: Tokens whose `expires_at < UTC_TIMESTAMP()` are no longer needed for JWT rejection.
- **Old Read `notifications`**: Read notifications older than 90 days.
- **Old `activity_logs`**: Audit records older than 180 days.
- **Optimizer Statistics**: Runs `ANALYZE TABLE` across core tables without locking writes.

## 2. Retention Policy Recommendations

| Table | Suggested Retention | Cleanup Condition |
|---|---|---|
| `revoked_tokens` | Until JWT `expires_at` | `expires_at < UTC_TIMESTAMP()` |
| `notifications` | 90 days (if `is_read = TRUE`) | `is_read = TRUE AND created_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 90 DAY)` |
| `activity_logs` | 180–365 days | Archive before deleting if compliance requires |
| `reports` | Keep `RESOLVED`/`DISMISSED` | Retain for moderation audit trail |

## 3. Running Cleanup Safely

1. Take a backup first (see `BACKUP_AND_RESTORE.md`).
2. Run the `SELECT COUNT(*)` audit queries in `database/maintenance.sql` to preview affected row counts.
3. Run commented `DELETE` statements inside a transaction or off-peak window in MySQL Workbench.
