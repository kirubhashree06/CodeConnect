# CodeConnect MySQL 8+ Monitoring & Health Guide

Operational monitoring reference for CodeConnect's MySQL 8.0 instance and Spring Boot HikariCP pool.

## 1. HikariCP Alignment (`backend/src/main/resources/application.yml`)
- `maximum-pool-size: 15`
- `minimum-idle: 5`
- `connection-timeout: 30000` (30s)

Ensure MySQL `max_connections` (default `151`) has sufficient headroom above `maximum-pool-size` across all running backend instances and Workbench sessions.

## 2. Running Health Checks (`database/health_checks.sql`)

| Check | What to Look For |
|---|---|
| `Threads_connected` vs `max_connections` | Keep utilization well below 80%. |
| `Aborted_connects` | Spikes indicate wrong credentials or `allowPublicKeyRetrieval` issues. |
| `information_schema.processlist` | Identify queries stuck in `Sending data` or `Waiting for table metadata lock`. |
| `Innodb_row_lock_waits` | High waits indicate contention on hot rows (`snippets`, `questions`, `notifications`). |
