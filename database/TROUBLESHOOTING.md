# CodeConnect Database Setup Troubleshooting Guide

Common MySQL 8+ and Flyway issues when setting up CodeConnect locally, and how to resolve them.

## 1. `Communications link failure` / Connection Refused (`127.0.0.1:3306`)
- **Cause**: The `MySQL80` Windows service is stopped, or MySQL is listening on a different port.
- **Fix**:
  1. Check service status in PowerShell: `Get-Service *mysql*`
  2. Start the service if stopped: `Start-Service MySQL80` (run PowerShell as Administrator).
  3. Confirm `DB_URL` in `backend/.env` matches the active port (`127.0.0.1:3306`).

## 2. `Public Key Retrieval is not allowed`
- **Cause**: MySQL 8.0 `caching_sha2_password` authentication over non-SSL JDBC requires `allowPublicKeyRetrieval=true`.
- **Fix**: Ensure `DB_URL` in `backend/.env` includes:
  ```text
  jdbc:mysql://127.0.0.1:3306/codeconnect?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
  ```

## 3. `Unknown database 'codeconnect'`
- **Cause**: MySQL is running, but the `codeconnect` schema has not been created yet.
- **Fix**: Run `database/schema.sql` in MySQL Workbench (or create the empty schema `CREATE DATABASE IF NOT EXISTS codeconnect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`) before starting the backend.

## 4. `Found non-empty schema(s) "codeconnect" but no schema history table`
- **Cause**: Tables were created manually (e.g., via `schema.sql`) and Flyway needs `baseline-on-migrate: true`.
- **Fix**: `backend/src/main/resources/application.yml` already sets `spring.flyway.baseline-on-migrate: true`. Verify you have not overridden it in environment variables or custom profiles.

## 5. `Schema-validation: missing table` or `wrong column type`
- **Cause**: Hibernate `ddl-auto: validate` detected a mismatch between JPA entities and the MySQL tables.
- **Fix**: Verify `database/schema.sql` matches `backend/src/main/resources/db/migration/V1__initial_schema.sql` and run `database/test_database.sql` in MySQL Workbench to confirm all 19 tables, 19 primary keys, and 24 foreign keys exist.

## 6. Demo Accounts Cannot Log In After Running `seed.sql`
- **Cause**: `database/seed.sql` intentionally uses non-loginable placeholder hashes (`$2a$10$REPLACE_WITH_LOCAL_BCRYPT_HASH...`) so no passwords are stored in Git.
- **Fix**:
  1. Set `SEED_DEMO_DATA=true` and `DEMO_ADMIN_PASSWORD`, `DEMO_LEADER_PASSWORD`, `DEMO_DEVELOPER_PASSWORD` in `backend/.env`.
  2. If `seed.sql` already inserted the placeholder rows, remove only those placeholder rows or update their `password_hash` before restarting the backend so `DataSeeder` can seed them with valid BCrypt hashes.

## 7. `JWT_SECRET` Missing or Too Short on Backend Startup
- **Cause**: `app.jwt.secret` requires a Base64-encoded secret of at least 32 bytes.
- **Fix**: Generate a 48-byte Base64 secret in PowerShell and set `JWT_SECRET=` in `backend/.env`:
  ```powershell
  $b = New-Object byte[] 48; [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b)
  ```
