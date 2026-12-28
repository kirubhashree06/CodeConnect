# CodeConnect MySQL Workbench Quick Reference

Common commands for inspecting and verifying the `codeconnect` database locally.

## Connection Details
- **Host**: `127.0.0.1`
- **Port**: `3306`
- **Schema**: `codeconnect`
- **Charset / Collation**: `utf8mb4` / `utf8mb4_unicode_ci`

## Useful Workbench Snippets

```sql
-- Check Flyway migration history
SELECT version, description, type, installed_on, success
FROM codeconnect.flyway_schema_history
ORDER BY installed_rank;

-- List all tables and estimated row counts
SELECT table_name, table_rows
FROM information_schema.tables
WHERE table_schema = 'codeconnect'
ORDER BY table_name;

-- Verify active users and roles (password hashes omitted)
SELECT id, employee_id, name, email, role, team, status
FROM codeconnect.users
ORDER BY id;
```
