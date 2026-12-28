# CodeConnect Database Constraint Testing Guide

How to run the negative constraint test suite safely in an **isolated temporary MySQL 8+ database** without touching `codeconnect`.

## What `database/test_constraints_negative.sql` Verifies

1. **Unique `users.email`** rejects duplicate email inserts (`SQLSTATE 23000`).
2. **Unique `users.employee_id`** rejects duplicate employee IDs (`SQLSTATE 23000`).
3. **Unique `bookmarks (user_id, target_type, target_id)`** rejects duplicate bookmarks.
4. **Foreign Key `snippets.author_id`** rejects non-existent author IDs.
5. **`ON DELETE RESTRICT`** prevents deleting a user who has authored snippets.

All test inserts run inside a `START TRANSACTION` / `ROLLBACK` block.

## Safe Execution in an Isolated Test Database

```powershell
$env:MYSQL_PWD = "<your_mysql_password>"
$mysql = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"

& $mysql -h 127.0.0.1 -P 3306 -u <user> -e "CREATE DATABASE IF NOT EXISTS codeconnect_test_iso CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
Get-Content "backend\src\main\resources\db\migration\V1__initial_schema.sql" -Raw | & $mysql -h 127.0.0.1 -P 3306 -u <user> -D codeconnect_test_iso
Get-Content "database\test_constraints_negative.sql" -Raw | & $mysql -h 127.0.0.1 -P 3306 -u <user> -D codeconnect_test_iso
& $mysql -h 127.0.0.1 -P 3306 -u <user> -e "DROP DATABASE IF EXISTS codeconnect_test_iso;"
Remove-Item Env:MYSQL_PWD
```
