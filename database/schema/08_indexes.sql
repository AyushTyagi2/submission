-- ============================================================================
-- File: 08_indexes.sql
-- Purpose: Performance indexes for common queries
-- ============================================================================

-- ============================================================================
-- CORE TABLES INDEXES
-- ============================================================================

-- Users table indexes
CREATE INDEX idx_users_login ON users(login_id) WHERE NOT is_deleted;
CREATE INDEX idx_users_email ON users(email) WHERE NOT is_deleted;
CREATE INDEX idx_users_role ON users(role) WHERE NOT is_deleted;
CREATE INDEX idx_users_person ON users(person_id) WHERE NOT is_deleted;
CREATE INDEX idx_users_created_at ON users(created_at) WHERE NOT is_deleted;

-- Person table indexes
CREATE INDEX idx_person_org ON person(org_id) WHERE NOT is_deleted;
CREATE INDEX idx_person_dept ON person(dept_name) WHERE NOT is_deleted;
CREATE INDEX idx_person_status ON person(current_status) WHERE NOT is_deleted;
CREATE INDEX idx_person_year_degree ON person(year_of_entry, degree) WHERE NOT is_deleted;

-- ============================================================================
-- ACADEMIC TABLES INDEXES
-- ============================================================================

-- Academic calendar indexes
CREATE INDEX idx_calendar_session ON academic_calendar(acad_session) WHERE NOT is_deleted;
CREATE INDEX idx_calendar_event_date ON academic_calendar(event_date) WHERE NOT is_deleted;

-- Courses indexes
CREATE INDEX idx_courses_code ON courses(code) WHERE NOT is_deleted;
CREATE INDEX idx_courses_status ON courses(status) WHERE NOT is_deleted;
CREATE INDEX idx_courses_author ON courses(author_id) WHERE NOT is_deleted;
CREATE INDEX idx_courses_title_trgm ON courses USING gin(title gin_trgm_ops) WHERE NOT is_deleted;

-- Course offerings indexes
CREATE INDEX idx_offerings_session ON course_offerings(acad_session) WHERE NOT is_deleted;
CREATE INDEX idx_offerings_course ON course_offerings(course_id) WHERE NOT is_deleted;
CREATE INDEX idx_offerings_status ON course_offerings(status) WHERE NOT is_deleted;
CREATE INDEX idx_offerings_session_course ON course_offerings(acad_session, course_id) WHERE NOT is_deleted;
CREATE INDEX idx_offerings_dept ON course_offerings(dept_name) WHERE NOT is_deleted;

-- Course instructors indexes
CREATE INDEX idx_ci_offering ON course_instructors(offering_id) WHERE NOT is_deleted;
CREATE INDEX idx_ci_instructor ON course_instructors(instructor_id) WHERE NOT is_deleted;
CREATE INDEX idx_ci_coordinator ON course_instructors(is_coordinator) WHERE NOT is_deleted AND is_coordinator = TRUE;

-- ============================================================================
-- ENROLLMENT TABLES INDEXES
-- ============================================================================

-- Course enrollments indexes
CREATE INDEX idx_enrollments_offering ON course_enrollments(course_offering_id) WHERE NOT is_deleted;
CREATE INDEX idx_enrollments_student ON course_enrollments(student_id) WHERE NOT is_deleted;
CREATE INDEX idx_enrollments_status ON course_enrollments(enrollment_status) WHERE NOT is_deleted;
CREATE INDEX idx_enrollments_student_status ON course_enrollments(student_id, enrollment_status) WHERE NOT is_deleted;
CREATE INDEX idx_enrollments_offering_status ON course_enrollments(course_offering_id, enrollment_status) WHERE NOT is_deleted;

-- Student attendance indexes
CREATE INDEX idx_attendance_enrollment ON student_attendance(enrollment_id) WHERE NOT is_deleted;
CREATE INDEX idx_attendance_date ON student_attendance(attendance_date) WHERE NOT is_deleted;
CREATE INDEX idx_attendance_date_enrollment ON student_attendance(attendance_date, enrollment_id) WHERE NOT is_deleted;
CREATE INDEX idx_attendance_status ON student_attendance(status) WHERE NOT is_deleted;

-- Attendance photos indexes
CREATE INDEX idx_photos_offering ON attendance_photos(offering_id) WHERE NOT is_deleted;
CREATE INDEX idx_photos_date ON attendance_photos(attendance_date) WHERE NOT is_deleted;
CREATE INDEX idx_photos_status ON attendance_photos(status) WHERE NOT is_deleted;

-- Student credits indexes
CREATE INDEX idx_credits_student ON student_credits(student_id) WHERE NOT is_deleted;
CREATE INDEX idx_credits_session ON student_credits(acad_session) WHERE NOT is_deleted;
CREATE INDEX idx_credits_student_session ON student_credits(student_id, acad_session) WHERE NOT is_deleted;

-- ============================================================================
-- RESEARCH TABLES INDEXES
-- ============================================================================

-- Doctoral committees indexes
CREATE INDEX idx_dc_student ON doctoral_committees(student_id) WHERE NOT is_deleted;
CREATE INDEX idx_dc_status ON doctoral_committees(status) WHERE NOT is_deleted;
CREATE INDEX idx_dc_dates ON doctoral_committees(effective_from, effective_to) WHERE NOT is_deleted;

-- DC members indexes
CREATE INDEX idx_dcm_dc ON dc_members(dc_id) WHERE NOT is_deleted;
CREATE INDEX idx_dcm_member ON dc_members(member_id) WHERE NOT is_deleted;
CREATE INDEX idx_dcm_role ON dc_members(role) WHERE NOT is_deleted;
CREATE INDEX idx_dcm_external ON dc_members(is_external) WHERE NOT is_deleted;

-- Academic milestones indexes
CREATE INDEX idx_milestones_student ON academic_milestones(student_id) WHERE NOT is_deleted;
CREATE INDEX idx_milestones_dc ON academic_milestones(dc_id) WHERE NOT is_deleted;
CREATE INDEX idx_milestones_date ON academic_milestones(milestone_date) WHERE NOT is_deleted;
CREATE INDEX idx_milestones_type ON academic_milestones(milestone) WHERE NOT is_deleted;

-- PhD progress reports indexes
CREATE INDEX idx_reports_student ON phd_progress_reports(student_id) WHERE NOT is_deleted;
CREATE INDEX idx_reports_session ON phd_progress_reports(acad_session) WHERE NOT is_deleted;
CREATE INDEX idx_reports_member ON phd_progress_reports(dc_member_id) WHERE NOT is_deleted;
CREATE INDEX idx_reports_status ON phd_progress_reports(status) WHERE NOT is_deleted;

-- Student supervisors indexes
CREATE INDEX idx_supervisors_student ON student_supervisors(student_id) WHERE NOT is_deleted;
CREATE INDEX idx_supervisors_supervisor ON student_supervisors(supervisor_id) WHERE NOT is_deleted;
CREATE INDEX idx_supervisors_primary ON student_supervisors(is_primary) WHERE NOT is_deleted AND is_primary = TRUE;

-- ============================================================================
-- FEEDBACK TABLES INDEXES
-- ============================================================================

-- Feedback forms indexes
CREATE INDEX idx_forms_active ON feedback_forms(is_active) WHERE NOT is_deleted;
CREATE INDEX idx_forms_type ON feedback_forms(form_type) WHERE NOT is_deleted;

-- Feedback questions indexes
CREATE INDEX idx_questions_form ON feedback_questions(form_id) WHERE NOT is_deleted;
CREATE INDEX idx_questions_order ON feedback_questions(display_order) WHERE NOT is_deleted;

-- Course instructor feedback indexes
CREATE INDEX idx_cif_instructor ON course_instructor_feedback(instructor_id) WHERE NOT is_deleted;
CREATE INDEX idx_cif_student ON course_instructor_feedback(student_id) WHERE NOT is_deleted;
CREATE INDEX idx_cif_submission ON course_instructor_feedback(submission_id) WHERE NOT is_deleted;
CREATE INDEX idx_cif_session ON course_instructor_feedback(acad_session) WHERE NOT is_deleted;

-- Student feedback status indexes
CREATE INDEX idx_sfs_form ON student_feedback_status(feedback_form_id) WHERE NOT is_deleted;
CREATE INDEX idx_sfs_instructor ON student_feedback_status(course_instructor_id) WHERE NOT is_deleted;
CREATE INDEX idx_sfs_student ON student_feedback_status(student_id) WHERE NOT is_deleted;
CREATE INDEX idx_sfs_submitted ON student_feedback_status(is_submitted) WHERE NOT is_deleted;

-- ============================================================================
-- AUXILIARY TABLES INDEXES
-- ============================================================================

-- Fees transactions indexes
CREATE INDEX idx_fees_student ON fees_transactions(student_id) WHERE NOT is_deleted;
CREATE INDEX idx_fees_session ON fees_transactions(acad_session) WHERE NOT is_deleted;
CREATE INDEX idx_fees_date ON fees_transactions(transaction_date) WHERE NOT is_deleted;
CREATE INDEX idx_fees_status ON fees_transactions(status) WHERE NOT is_deleted;

-- User documents indexes
CREATE INDEX idx_docs_user ON user_documents(user_id) WHERE NOT is_deleted;
CREATE INDEX idx_docs_category ON user_documents(category) WHERE NOT is_deleted;

-- Batch advisors indexes
CREATE INDEX idx_advisors_user ON batch_advisors(user_id) WHERE NOT is_deleted;
CREATE INDEX idx_advisors_year ON batch_advisors(year_of_entry) WHERE NOT is_deleted;
CREATE INDEX idx_advisors_degree ON batch_advisors(for_degree) WHERE NOT is_deleted;

-- Known faces indexes
CREATE INDEX idx_faces_user ON known_faces(user_id) WHERE NOT is_deleted;

-- Password reset keys indexes
CREATE INDEX idx_reset_login ON password_reset_keys(login_id) WHERE NOT is_deleted;
CREATE INDEX idx_reset_key ON password_reset_keys(reset_key) WHERE NOT is_deleted;
CREATE INDEX idx_reset_expires ON password_reset_keys(expires_at) WHERE NOT is_deleted;

-- ============================================================================
-- COMPOSITE INDEXES FOR COMMON QUERIES
-- ============================================================================

-- Find student's current enrollments with course info
CREATE INDEX idx_enrollments_composite ON course_enrollments(student_id, enrollment_status, course_offering_id) 
    WHERE NOT is_deleted AND enrollment_status = 'ACTIVE';

-- Find instructor's current courses
CREATE INDEX idx_instructor_courses_composite ON course_instructors(instructor_id, offering_id) 
    WHERE NOT is_deleted;

-- Attendance percentage calculations
CREATE INDEX idx_attendance_summary ON student_attendance(enrollment_id, status) WHERE NOT is_deleted;

-- Comments
COMMENT ON INDEX idx_users_login IS 'Fast lookup for user authentication';
COMMENT ON INDEX idx_enrollments_composite IS 'Optimized for student dashboard queries';
COMMENT ON INDEX idx_courses_title_trgm IS 'Enables fuzzy search on course titles';