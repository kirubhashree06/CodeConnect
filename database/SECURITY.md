# CodeConnect Database Security & Least-Privilege Guide

Best practices for managing MySQL 8+ roles, credentials, and environment isolation in CodeConnect.

## 1. Least-Privilege Roles (`database/roles_and_privileges.sql`)

| Role | Privileges on `codeconnect.*` | Intended Use |
|---|---|---|
| `codeconnect_app_role` | `SELECT, INSERT, UPDATE, DELETE` | Spring Boot runtime after Flyway migrations are applied. |
| `codeconnect_readonly_role` | `SELECT` | Analytics, reporting, and MySQL Workbench read-only inspection. |
| `codeconnect_admin_role` | `ALL PRIVILEGES` | Initial schema setup, Flyway migrations, and DBA administration. |

## 2. Assigning a Role to a Local User

Never commit passwords to Git. Create local users in MySQL Workbench or `mysql.exe` with strong passwords:

```sql
CREATE USER IF NOT EXISTS 'codeconnect_app'@'localhost' IDENTIFIED BY '<your_strong_password>';
GRANT 'codeconnect_app_role' TO 'codeconnect_app'@'localhost';
SET DEFAULT ROLE ALL TO 'codeconnect_app'@'localhost';
FLUSH PRIVILEGES;
```

## 3. Credential Hygiene

- Store local database credentials only in `backend/.env` (excluded by `.gitignore` and `backend/.gitignore`) or OS environment variables.
- Keep `backend/.env.example` free of real passwords and secrets.
- Prefer `MYSQL_PWD` in the current shell session over passing `-p<password>` on the command line.
