# CodeConnect MySQL 8+ Query Optimization Guide

Guidelines for verifying index usage and keeping CodeConnect queries fast as data grows.

## 1. Running Execution Plan Checks (`database/explain_plans.sql`)

Execute `database/explain_plans.sql` in MySQL Workbench or `mysql.exe` to inspect `type`, `possible_keys`, `key`, `rows`, and `Extra`:
- Prefer `ref`, `eq_ref`, `range`, or `index` over `ALL` (full table scan) on large tables.
- Look for `Using index` (covering index) and avoid `Using filesort` on high-traffic feeds where composite indexes exist.

## 2. Keyset Pagination vs. `OFFSET`

For large `snippets` or `questions` lists, prefer keyset pagination over deep `OFFSET`:

```sql
SELECT id, title, created_at
FROM snippets
WHERE status = 'PUBLISHED'
  AND created_at < '2026-12-28 00:00:00'
ORDER BY created_at DESC, id DESC
LIMIT 20;
```

## 3. Index-Friendly Predicates

- Avoid wrapping indexed columns in functions like `LOWER(team)` when exact-case or case-insensitive (`utf8mb4_unicode_ci`) collation already handles equality comparisons: `WHERE team = 'Frontend Architecture'` can use `idx_users_team`.
- Composite indexes in `database/indexes.sql` follow `(equality_col, sort_col)` order (e.g., `(status, created_at)` on `snippets` and `questions`).
