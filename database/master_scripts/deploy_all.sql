-- ============================================================================
-- File: master_scripts/deploy_all.sql
-- Purpose: Master deployment script - runs all SQL files in order
-- Usage: psql -U app_user -d academic_system -f deploy_all.sql
-- ============================================================================

\echo '============================================================================'
\echo 'ACADEMIC MANAGEMENT SYSTEM - DATABASE DEPLOYMENT'
\echo '============================================================================'
\echo ''

\echo 'Step 1: Installing extensions...'
\i ../schema/00_extensions.sql
\echo 'Extensions installed successfully'
\echo ''

\echo 'Step 2: Creating ENUM types...'
\i ../schema/01_enums.sql
\echo 'ENUM types created successfully'
\echo ''

\echo 'Step 3: Creating core tables...'
\i ../schema/02_tables_core.sql
\echo 'Core tables created successfully'
\echo ''

\echo 'Step 4: Creating academic tables...'
\i ../schema/03_tables_academic.sql
\echo 'Academic tables created successfully'
\echo ''

\echo 'Step 5: Creating enrollment tables...'
\i ../schema/04_tables_enrollment.sql
\echo 'Enrollment tables created successfully'
\echo ''

\echo 'Step 6: Creating research tables...'
\i ../schema/05_tables_research.sql
\echo 'Research tables created successfully'
\echo ''

\echo 'Step 7: Creating feedback tables...'
\i ../schema/06_tables_feedback.sql
\echo 'Feedback tables created successfully'
\echo ''

\echo 'Step 8: Creating auxiliary tables...'
\i ../schema/07_tables_auxiliary.sql
\echo 'Auxiliary tables created successfully'
\echo ''

\echo 'Step 9: Creating indexes...'
\i ../schema/08_indexes.sql
\echo 'Indexes created successfully'
\echo ''

\echo 'Step 10: Creating functions and triggers...'
\i ../functions/audit_triggers.sql
\echo 'Functions and triggers created successfully'
\echo ''

\echo 'Step 11: Creating views...'
\i ../views/student_views.sql
\echo 'Views created successfully'
\echo ''

\echo '============================================================================'
\echo 'DATABASE DEPLOYMENT COMPLETED SUCCESSFULLY!'
\echo '============================================================================'
\echo ''
\echo 'Database Statistics:'
\echo '--------------------'

SELECT 
    schemaname,
    COUNT(*) FILTER (WHERE tablename NOT LIKE 'pg_%') as table_count
FROM pg_tables 
WHERE schemaname = 'public'
GROUP BY schemaname;

SELECT 
    'Total Views: ' || COUNT(*)
FROM pg_views 
WHERE schemaname = 'public';

SELECT 
    'Total Functions: ' || COUNT(*)
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public' AND prokind = 'f';

SELECT 
    'Total Triggers: ' || COUNT(*)
FROM pg_trigger
WHERE NOT tgisinternal;

\echo ''
\echo 'Next steps:'
\echo '1. Review the created objects'
\echo '2. Run seed data scripts if available'
\echo '3. Configure application connection settings'
\echo '4. Set up backup procedures'
\echo ''