-- ============================================================================
-- CodeConnect MySQL 8+ Stored Procedures Verification Script
-- ============================================================================

USE codeconnect;

SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_schema = 'codeconnect'
  AND routine_type = 'PROCEDURE'
ORDER BY routine_name;

CALL sp_get_team_summary('Frontend Architecture');
CALL sp_get_user_activity_summary('developer@codeconnect.com');
CALL sp_preview_cleanup_counts();
