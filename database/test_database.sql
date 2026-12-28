-- ============================================================================
-- CodeConnect MySQL 8+ Database Verification & Constraint Test Script
-- Runs non-destructive assertions and rolled-back DML tests.
-- ============================================================================

USE codeconnect;

DROP PROCEDURE IF EXISTS run_codeconnect_db_tests;

DELIMITER $$
CREATE PROCEDURE run_codeconnect_db_tests()
BEGIN
    DECLARE v_table_count INT DEFAULT 0;
    DECLARE v_pk_count INT DEFAULT 0;
    DECLARE v_fk_count INT DEFAULT 0;
    DECLARE v_author_id BIGINT DEFAULT NULL;

    -- 1. Verify 19 application tables exist
    SELECT COUNT(*) INTO v_table_count
    FROM information_schema.tables
    WHERE table_schema = DATABASE()
      AND table_name <> 'flyway_schema_history';

    IF v_table_count <> 19 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'TEST FAILED: Expected 19 application tables';
    END IF;

    -- 2. Verify 19 primary keys
    SELECT COUNT(*) INTO v_pk_count
    FROM information_schema.table_constraints
    WHERE table_schema = DATABASE()
      AND table_name <> 'flyway_schema_history'
      AND constraint_type = 'PRIMARY KEY';

    IF v_pk_count <> 19 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'TEST FAILED: Expected 19 PRIMARY KEY constraints';
    END IF;

    -- 3. Verify 24 foreign keys
    SELECT COUNT(*) INTO v_fk_count
    FROM information_schema.table_constraints
    WHERE table_schema = DATABASE()
      AND constraint_type = 'FOREIGN KEY';

    IF v_fk_count <> 24 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'TEST FAILED: Expected 24 FOREIGN KEY constraints';
    END IF;

    -- 4. Transactional DML & default-value test (rolled back cleanly)
    SELECT id INTO v_author_id FROM users LIMIT 1;
    IF v_author_id IS NOT NULL THEN
        START TRANSACTION;
        INSERT INTO snippets (title, language, author_id, description, code)
        VALUES ('__db_test_snippet__', 'SQL', v_author_id, 'Transient test', 'SELECT 1;');

        IF NOT EXISTS (
            SELECT 1 FROM snippets
            WHERE title = '__db_test_snippet__' AND status = 'PUBLISHED' AND views = 0 AND likes = 0
        ) THEN
            ROLLBACK;
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'TEST FAILED: Snippet defaults not applied';
        END IF;
        ROLLBACK;
    END IF;

    SELECT
        'PASS' AS test_status,
        v_table_count AS tables_verified,
        v_pk_count AS primary_keys_verified,
        v_fk_count AS foreign_keys_verified;
END$$
DELIMITER ;

CALL run_codeconnect_db_tests();
DROP PROCEDURE IF EXISTS run_codeconnect_db_tests;
