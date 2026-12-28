-- ============================================================================
-- CodeConnect MySQL 8+ Views Verification Script
-- Verifies all 4 reporting views exist and return valid result sets.
-- ============================================================================

USE codeconnect;

SELECT table_name AS view_name
FROM information_schema.views
WHERE table_schema = 'codeconnect'
ORDER BY table_name;

SELECT * FROM vw_published_snippets_summary LIMIT 10;
SELECT * FROM vw_question_resolution_summary LIMIT 10;
SELECT * FROM vw_team_contribution_summary ORDER BY total_snippets DESC;
SELECT * FROM vw_moderation_queue ORDER BY created_at DESC LIMIT 10;
