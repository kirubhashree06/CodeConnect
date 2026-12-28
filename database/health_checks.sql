-- ============================================================================
-- CodeConnect MySQL 8+ Health & Connection Monitoring Queries
-- Read-only operational checks aligned with HikariCP settings.
-- ============================================================================

USE codeconnect;

-- 1. Server Version, Uptime, and UTC Timestamp
SELECT
    VERSION() AS mysql_version,
    UTC_TIMESTAMP() AS server_utc_time;

SHOW GLOBAL STATUS WHERE Variable_name IN (
    'Uptime',
    'Threads_connected',
    'Threads_running',
    'Max_used_connections',
    'Aborted_connects'
);

-- 2. Connection Pool Headroom vs. max_connections
SHOW VARIABLES WHERE Variable_name IN (
    'max_connections',
    'wait_timeout',
    'interactive_timeout',
    'character_set_server',
    'collation_server'
);

-- 3. Active Sessions on codeconnect
SELECT
    id,
    user,
    host,
    db,
    command,
    time AS duration_sec,
    state
FROM information_schema.processlist
WHERE db = 'codeconnect'
ORDER BY time DESC;

-- 4. InnoDB Buffer Pool & Row Lock Status
SHOW GLOBAL STATUS WHERE Variable_name IN (
    'Innodb_buffer_pool_read_requests',
    'Innodb_buffer_pool_reads',
    'Innodb_row_lock_waits',
    'Innodb_row_lock_time_avg'
);
