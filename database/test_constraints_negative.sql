-- ============================================================================
-- CodeConnect MySQL 8+ Negative Constraint Test Suite
-- IMPORTANT: Run ONLY against an isolated test database (never production).
-- Selects the active database via DATABASE(); does not hardcode USE codeconnect.
-- ============================================================================

DROP PROCEDURE IF EXISTS run_negative_constraint_tests;

DELIMITER $$
CREATE PROCEDURE run_negative_constraint_tests()
BEGIN
    DECLARE v_constraint_caught INT DEFAULT 0;
    DECLARE v_user_id BIGINT DEFAULT NULL;
    DECLARE v_passed INT DEFAULT 0;

    DECLARE CONTINUE HANDLER FOR SQLSTATE '23000'
    BEGIN
        SET v_constraint_caught = 1;
    END;

    -- Guard: refuse to run against a non-test database name if desired
    IF DATABASE() IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'No isolated test database selected.';
    END IF;

    START TRANSACTION;

    -- Seed transient parent user inside transaction
    INSERT INTO users (
        employee_id, name, email, password_hash, role,
        department, team, designation, joined_date
    ) VALUES (
        'TEST-9001', 'Test User', 'negtest@example.local', 'placeholder_hash',
        'DEVELOPER', 'QA', 'Database', 'Tester', '2026-01-01'
    );
    SET v_user_id = LAST_INSERT_ID();

    -- Test 1: Duplicate email must fail (SQLSTATE 23000)
    SET v_constraint_caught = 0;
    INSERT INTO users (
        employee_id, name, email, password_hash, role,
        department, team, designation, joined_date
    ) VALUES (
        'TEST-9002', 'Dup Email', 'negtest@example.local', 'placeholder_hash',
        'DEVELOPER', 'QA', 'Database', 'Tester', '2026-01-01'
    );
    IF v_constraint_caught <> 1 THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'FAIL: Duplicate users.email was not rejected';
    END IF;
    SET v_passed = v_passed + 1;

    -- Test 2: Duplicate employee_id must fail (SQLSTATE 23000)
    SET v_constraint_caught = 0;
    INSERT INTO users (
        employee_id, name, email, password_hash, role,
        department, team, designation, joined_date
    ) VALUES (
        'TEST-9001', 'Dup EmpId', 'negtest2@example.local', 'placeholder_hash',
        'DEVELOPER', 'QA', 'Database', 'Tester', '2026-01-01'
    );
    IF v_constraint_caught <> 1 THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'FAIL: Duplicate users.employee_id was not rejected';
    END IF;
    SET v_passed = v_passed + 1;

    -- Test 3: Duplicate bookmark (user_id, target_type, target_id) must fail
    INSERT INTO bookmarks (user_id, target_type, target_id) VALUES (v_user_id, 'SNIPPET', 999);
    SET v_constraint_caught = 0;
    INSERT INTO bookmarks (user_id, target_type, target_id) VALUES (v_user_id, 'SNIPPET', 999);
    IF v_constraint_caught <> 1 THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'FAIL: Duplicate bookmark was not rejected';
    END IF;
    SET v_passed = v_passed + 1;

    -- Test 4: Invalid snippets.author_id FK must fail
    SET v_constraint_caught = 0;
    INSERT INTO snippets (title, language, author_id, description, code)
    VALUES ('Orphan Snippet', 'SQL', 999999999, 'Invalid FK', 'SELECT 1;');
    IF v_constraint_caught <> 1 THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'FAIL: Invalid snippets.author_id FK was not rejected';
    END IF;
    SET v_passed = v_passed + 1;

    -- Test 5: ON DELETE RESTRICT on users with authored snippet must fail
    INSERT INTO snippets (title, language, author_id, description, code)
    VALUES ('Owned Snippet', 'SQL', v_user_id, 'Restrict test', 'SELECT 1;');
    SET v_constraint_caught = 0;
    DELETE FROM users WHERE id = v_user_id;
    IF v_constraint_caught <> 1 THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'FAIL: ON DELETE RESTRICT on users was not enforced';
    END IF;
    SET v_passed = v_passed + 1;

    ROLLBACK;

    SELECT
        'PASS' AS negative_suite_status,
        DATABASE() AS tested_database,
        v_passed AS assertions_passed;
END$$
DELIMITER ;

CALL run_negative_constraint_tests();
DROP PROCEDURE IF EXISTS run_negative_constraint_tests;
