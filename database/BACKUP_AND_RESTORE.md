# CodeConnect MySQL Backup & Restore Guide

Use these procedures to back up and restore the `codeconnect` MySQL 8+ database locally without exposing credentials in scripts or version control.

## 1. Full Database Backup (`mysqldump`)

Run from PowerShell (Windows) using `MYSQL_PWD` in the current shell session so no password appears in command history or process arguments:

```powershell
$env:MYSQL_PWD = "<your_mysql_password>"
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqldump.exe" `
  -h 127.0.0.1 -P 3306 -u <your_mysql_username> `
  --single-transaction --routines --triggers --events `
  --databases codeconnect > "codeconnect_backup_$(Get-Date -Format 'yyyyMMdd_HHmmss').sql"
Remove-Item Env:MYSQL_PWD
```

### Schema-Only Backup
```powershell
$env:MYSQL_PWD = "<your_mysql_password>"
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqldump.exe" `
  -h 127.0.0.1 -P 3306 -u <your_mysql_username> `
  --no-data --databases codeconnect > "codeconnect_schema_backup.sql"
Remove-Item Env:MYSQL_PWD
```

## 2. Restore from Backup

### Option A: PowerShell (`mysql.exe`)
```powershell
$env:MYSQL_PWD = "<your_mysql_password>"
Get-Content "codeconnect_backup_YYYYMMDD_HHMMSS.sql" -Raw | `
  & "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -h 127.0.0.1 -P 3306 -u <your_mysql_username>
Remove-Item Env:MYSQL_PWD
```

### Option B: MySQL Workbench
1. Connect to `127.0.0.1:3306` in MySQL Workbench.
2. Open **Server → Data Import**.
3. Select **Import from Self-Contained File** and choose your `.sql` backup.
4. Click **Start Import**.

## 3. Flyway History & Maintenance Notes

- Full backups created with `--databases codeconnect` include `flyway_schema_history`, preserving migration state across restores.
- Never commit `.sql` backup dumps containing real user data or password hashes to GitHub.
- Periodically clean up expired JWT revocation rows:
  ```sql
  DELETE FROM revoked_tokens WHERE expires_at < UTC_TIMESTAMP();
  ```
