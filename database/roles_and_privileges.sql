-- ============================================================================
-- CodeConnect MySQL 8+ Least-Privilege Roles & Grants
-- Safe to re-run (uses CREATE ROLE IF NOT EXISTS).
-- Contains NO user passwords or credentials.
-- ============================================================================

-- 1. Create standard MySQL 8.0 roles
CREATE ROLE IF NOT EXISTS
    'codeconnect_app_role',
    'codeconnect_readonly_role',
    'codeconnect_admin_role';

-- 2. Application Runtime Role (DML only — no DROP/ALTER/CREATE)
GRANT SELECT, INSERT, UPDATE, DELETE
    ON codeconnect.*
    TO 'codeconnect_app_role';

-- 3. Read-Only Analytics / Reporting Role
GRANT SELECT
    ON codeconnect.*
    TO 'codeconnect_readonly_role';

-- 4. Migration / DBA Role (full privileges on codeconnect schema only)
GRANT ALL PRIVILEGES
    ON codeconnect.*
    TO 'codeconnect_admin_role';

FLUSH PRIVILEGES;

-- 5. Verify role grants
SHOW GRANTS FOR 'codeconnect_app_role';
SHOW GRANTS FOR 'codeconnect_readonly_role';
SHOW GRANTS FOR 'codeconnect_admin_role';
