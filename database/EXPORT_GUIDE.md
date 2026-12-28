# CodeConnect Privacy-Safe JSON Export Guide

`database/export_json.sql` uses MySQL 8.0 `JSON_ARRAYAGG` and `JSON_OBJECT` to export public knowledge-sharing data without exposing sensitive fields.

## Excluded Sensitive & Private Data
The export queries intentionally **omit**:
- `users.password_hash`, `users.email`, `users.employee_id`, `users.location`
- `revoked_tokens` (JWT revocation hashes)
- `notifications`, `reports`, and `activity_logs`

## Exporting from MySQL Workbench
1. Open `database/export_json.sql` in MySQL Workbench.
2. Execute the desired `SELECT JSON_ARRAYAGG(...)` query.
3. Right-click the result cell → **Copy Field (unquoted)** or **Export Resultset** to `.json`.
