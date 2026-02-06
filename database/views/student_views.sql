-- ============================================================================
-- File: views/student_views.sql
-- Purpose: Commonly used views for student-related queries
-- ============================================================================

-- Active students view
CREATE OR REPLACE VIEW v_active_students AS
SELECT 
    u.id,
    u.uuid,
    u.login_id,
    u.email,
    u.first_name,
    u.last_name,
    u.first_name || ' ' || COALESCE(u.last_name, '') AS full_name,
    p.org_id,
    p.gender,
    p.dept_name,
    p.year_of_entry,
    p.degree,
    p.category,
    p.current_status,
    p.date_of_birth,
    p.phone,
    u.created_at AS registered_at
FROM users u
JOIN person p ON u.person_id = p.id
WHERE u.role = 'STU' 
    AND p.current_status = 'ACTIVE' 
    AND NOT u.is_deleted 
    AND NOT p.is_deleted;

COMMENT ON VIEW v_active_students IS 'All currently active students with profile information';

-- Student current enrollments
CREATE OR REPLACE VIEW v_student_current_enrollments AS
SELECT 
    ce.id AS enrollment_id,
    ce.student_id,
    u.login_id,
    u.first_name || ' ' || COALESCE(u.last_name, '') AS student_name,
    co.id AS offering_id,
    co.acad_session,
    c.code AS course_code,
    c.title AS course_title,
    c.credits,
    co.section,
    ci.instructor_id,
    i.first_name || ' ' || COALESCE(i.last_name, '') AS instructor_name,
    ce.enrollment_type,
    ce.enrollment_status,
    ce.current_score,
    ce.grade,
    ce.enrolled_at
FROM course_enrollments ce
JOIN users u ON ce.student_id = u.id
JOIN course_offerings co ON ce.course_offering_id = co.id
JOIN courses c ON co.course_id = c.id
LEFT JOIN course_instructors ci ON ci.offering_id = co.id AND ci.is_coordinator = TRUE
LEFT JOIN users i ON ci.instructor_id = i.id
WHERE ce.enrollment_status = 'ACTIVE' 
    AND NOT ce.is_deleted 
    AND NOT co.is_deleted 
    AND NOT c.is_deleted;

COMMENT ON VIEW v_student_current_enrollments IS 'Students current active course enrollments with course and instructor details';

-- Student attendance summary
CREATE OR REPLACE VIEW v_student_attendance_summary AS
SELECT 
    ce.id AS enrollment_id,
    ce.student_id,
    u.login_id,
    ce.course_offering_id,
    c.code AS course_code,
    c.title AS course_title,
    co.acad_session,
    COUNT(sa.id) FILTER (WHERE sa.status = 'P') AS present_count,
    COUNT(sa.id) FILTER (WHERE sa.status = 'A') AS absent_count,
    COUNT(sa.id) FILTER (WHERE sa.status = 'L') AS late_count,
    COUNT(sa.id) FILTER (WHERE sa.status = 'E') AS excused_count,
    COUNT(sa.id) AS total_classes,
    ROUND(
        (COUNT(sa.id) FILTER (WHERE sa.status = 'P')::DECIMAL / 
        NULLIF(COUNT(sa.id), 0)) * 100, 
        2
    ) AS attendance_percentage
FROM course_enrollments ce
JOIN users u ON ce.student_id = u.id
JOIN course_offerings co ON ce.course_offering_id = co.id
JOIN courses c ON co.course_id = c.id
LEFT JOIN student_attendance sa ON sa.enrollment_id = ce.id AND NOT sa.is_deleted
WHERE NOT ce.is_deleted
GROUP BY ce.id, ce.student_id, u.login_id, ce.course_offering_id, c.code, c.title, co.acad_session;

COMMENT ON VIEW v_student_attendance_summary IS 'Attendance summary and percentage per enrollment';

-- Student academic performance
CREATE OR REPLACE VIEW v_student_academic_performance AS
SELECT 
    u.id AS student_id,
    u.login_id,
    u.first_name || ' ' || COALESCE(u.last_name, '') AS student_name,
    p.org_id,
    p.dept_name,
    p.degree,
    p.year_of_entry,
    sc.acad_session,
    sc.sgpa,
    sc.cgpa,
    sc.credits_earned,
    sc.credits_registered,
    sc.credits_earned_total,
    ROUND((sc.credits_earned::DECIMAL / NULLIF(sc.credits_registered, 0)) * 100, 2) AS completion_rate
FROM users u
JOIN person p ON u.person_id = p.id
LEFT JOIN student_credits sc ON sc.student_id = u.id AND NOT sc.is_deleted
WHERE u.role = 'STU' AND NOT u.is_deleted AND NOT p.is_deleted
ORDER BY u.id, sc.acad_session;

COMMENT ON VIEW v_student_academic_performance IS 'Student academic performance with GPA and credits';

-- Student full profile
CREATE OR REPLACE VIEW v_student_full_profile AS
SELECT 
    u.id,
    u.uuid,
    u.login_id,
    u.email,
    u.first_name,
    u.last_name,
    u.first_name || ' ' || COALESCE(u.last_name, '') AS full_name,
    u.is_locked,
    u.last_login_at,
    p.org_id,
    p.gender,
    p.dept_name,
    p.year_of_entry,
    p.degree,
    p.category,
    p.current_status,
    p.date_of_birth,
    p.phone,
    p.address,
    -- Current semester stats
    latest_sc.cgpa,
    latest_sc.sgpa AS latest_sgpa,
    latest_sc.credits_earned_total,
    latest_sc.acad_session AS latest_session,
    -- Supervisors (for research students)
    STRING_AGG(DISTINCT sup.first_name || ' ' || COALESCE(sup.last_name, ''), ', ') 
        FILTER (WHERE ss.is_primary = TRUE) AS primary_supervisor,
    STRING_AGG(DISTINCT cosup.first_name || ' ' || COALESCE(cosup.last_name, ''), ', ') 
        FILTER (WHERE ss.is_primary = FALSE) AS co_supervisors
FROM users u
JOIN person p ON u.person_id = p.id
LEFT JOIN LATERAL (
    SELECT * FROM student_credits sc 
    WHERE sc.student_id = u.id AND NOT sc.is_deleted
    ORDER BY sc.acad_session DESC LIMIT 1
) latest_sc ON TRUE
LEFT JOIN student_supervisors ss ON ss.student_id = u.id AND NOT ss.is_deleted AND ss.to_date IS NULL
LEFT JOIN users sup ON ss.supervisor_id = sup.id AND ss.is_primary = TRUE
LEFT JOIN users cosup ON ss.supervisor_id = cosup.id AND ss.is_primary = FALSE
WHERE u.role = 'STU' AND NOT u.is_deleted AND NOT p.is_deleted
GROUP BY u.id, u.uuid, u.login_id, u.email, u.first_name, u.last_name, u.is_locked, 
         u.last_login_at, p.org_id, p.gender, p.dept_name, p.year_of_entry, p.degree, 
         p.category, p.current_status, p.date_of_birth, p.phone, p.address,
         latest_sc.cgpa, latest_sc.sgpa, latest_sc.credits_earned_total, latest_sc.acad_session;

COMMENT ON VIEW v_student_full_profile IS 'Comprehensive student profile with latest academic stats and supervisors';

-- Students by batch and degree
CREATE OR REPLACE VIEW v_students_by_batch AS
SELECT 
    p.year_of_entry,
    p.degree,
    p.dept_name,
    p.current_status,
    COUNT(*) AS student_count,
    STRING_AGG(u.login_id, ', ' ORDER BY u.login_id) AS student_ids
FROM users u
JOIN person p ON u.person_id = p.id
WHERE u.role = 'STU' AND NOT u.is_deleted AND NOT p.is_deleted
GROUP BY p.year_of_entry, p.degree, p.dept_name, p.current_status
ORDER BY p.year_of_entry DESC, p.degree, p.dept_name;

COMMENT ON VIEW v_students_by_batch IS 'Student count grouped by batch, degree, and department';