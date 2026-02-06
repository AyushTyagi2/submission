-- ============================================================================
-- File: functions/audit_triggers.sql
-- Purpose: Auto-update triggers for audit fields
-- ============================================================================

-- Function to auto-update updated_at and txn_no
CREATE OR REPLACE FUNCTION update_audit_fields()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    NEW.txn_no = OLD.txn_no + 1;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION update_audit_fields() IS 'Automatically updates updated_at timestamp and increments txn_no';

-- ============================================================================
-- APPLY TRIGGERS TO ALL TABLES
-- ============================================================================

-- Core tables
CREATE TRIGGER update_users_audit BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_person_audit BEFORE UPDATE ON person
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_password_reset_keys_audit BEFORE UPDATE ON password_reset_keys
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_known_faces_audit BEFORE UPDATE ON known_faces
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_batch_advisors_audit BEFORE UPDATE ON batch_advisors
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_user_documents_audit BEFORE UPDATE ON user_documents
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

-- Academic tables
CREATE TRIGGER update_academic_calendar_audit BEFORE UPDATE ON academic_calendar
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_system_settings_audit BEFORE UPDATE ON system_settings
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_courses_audit BEFORE UPDATE ON courses
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_course_offerings_audit BEFORE UPDATE ON course_offerings
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_course_categories_audit BEFORE UPDATE ON course_categories
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_course_instructors_audit BEFORE UPDATE ON course_instructors
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_course_slot_timings_audit BEFORE UPDATE ON course_slot_timings
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_workflow_notes_audit BEFORE UPDATE ON workflow_notes
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

-- Enrollment tables
CREATE TRIGGER update_course_enrollments_audit BEFORE UPDATE ON course_enrollments
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_student_attendance_audit BEFORE UPDATE ON student_attendance
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_attendance_photos_audit BEFORE UPDATE ON attendance_photos
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_student_credits_audit BEFORE UPDATE ON student_credits
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

-- Research tables
CREATE TRIGGER update_doctoral_committees_audit BEFORE UPDATE ON doctoral_committees
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_dc_members_audit BEFORE UPDATE ON dc_members
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_academic_milestones_audit BEFORE UPDATE ON academic_milestones
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_phd_progress_reports_audit BEFORE UPDATE ON phd_progress_reports
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_student_supervisors_audit BEFORE UPDATE ON student_supervisors
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

-- Feedback tables
CREATE TRIGGER update_feedback_forms_audit BEFORE UPDATE ON feedback_forms
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_feedback_questions_audit BEFORE UPDATE ON feedback_questions
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_course_instructor_feedback_audit BEFORE UPDATE ON course_instructor_feedback
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER update_student_feedback_status_audit BEFORE UPDATE ON student_feedback_status
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

-- Auxiliary tables
CREATE TRIGGER update_fees_transactions_audit BEFORE UPDATE ON fees_transactions
    FOR EACH ROW EXECUTE FUNCTION update_audit_fields();

-- ============================================================================
-- FUNCTION: Update enrollment count
-- ============================================================================

CREATE OR REPLACE FUNCTION update_enrollment_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE course_offerings 
        SET current_enrollment = current_enrollment + 1
        WHERE id = NEW.course_offering_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE course_offerings 
        SET current_enrollment = current_enrollment - 1
        WHERE id = OLD.course_offering_id;
    ELSIF TG_OP = 'UPDATE' AND OLD.enrollment_status = 'ACTIVE' AND NEW.enrollment_status != 'ACTIVE' THEN
        UPDATE course_offerings 
        SET current_enrollment = current_enrollment - 1
        WHERE id = OLD.course_offering_id;
    ELSIF TG_OP = 'UPDATE' AND OLD.enrollment_status != 'ACTIVE' AND NEW.enrollment_status = 'ACTIVE' THEN
        UPDATE course_offerings 
        SET current_enrollment = current_enrollment + 1
        WHERE id = NEW.course_offering_id;
    END IF;
    
    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    ELSE
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER maintain_enrollment_count
    AFTER INSERT OR UPDATE OR DELETE ON course_enrollments
    FOR EACH ROW EXECUTE FUNCTION update_enrollment_count();

COMMENT ON FUNCTION update_enrollment_count() IS 'Automatically maintains current_enrollment count in course_offerings';

-- ============================================================================
-- FUNCTION: Validate enrollment capacity
-- ============================================================================

CREATE OR REPLACE FUNCTION check_enrollment_capacity()
RETURNS TRIGGER AS $$
DECLARE
    v_current_count INTEGER;
    v_max_count INTEGER;
BEGIN
    SELECT current_enrollment, max_enrollment 
    INTO v_current_count, v_max_count
    FROM course_offerings 
    WHERE id = NEW.course_offering_id;
    
    IF v_current_count >= v_max_count THEN
        RAISE EXCEPTION 'Course offering % is full (max: %)', NEW.course_offering_id, v_max_count;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER validate_enrollment_capacity
    BEFORE INSERT ON course_enrollments
    FOR EACH ROW 
    WHEN (NEW.enrollment_status = 'ACTIVE')
    EXECUTE FUNCTION check_enrollment_capacity();

COMMENT ON FUNCTION check_enrollment_capacity() IS 'Prevents enrollment when course is at capacity';

-- ============================================================================
-- FUNCTION: Auto-lock user after failed attempts
-- ============================================================================

CREATE OR REPLACE FUNCTION auto_lock_user()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.failed_login_attempts >= 10 THEN
        NEW.is_locked = TRUE;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_failed_login_attempts
    BEFORE UPDATE ON users
    FOR EACH ROW 
    WHEN (NEW.failed_login_attempts >= 10)
    EXECUTE FUNCTION auto_lock_user();

COMMENT ON FUNCTION auto_lock_user() IS 'Automatically locks user account after 10 failed login attempts';

-- ============================================================================
-- FUNCTION: Set dropped_at timestamp
-- ============================================================================

CREATE OR REPLACE FUNCTION set_enrollment_dropped_at()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.enrollment_status = 'ACTIVE' AND NEW.enrollment_status = 'DROPPED' THEN
        NEW.dropped_at = NOW();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_dropped_at
    BEFORE UPDATE ON course_enrollments
    FOR EACH ROW 
    EXECUTE FUNCTION set_enrollment_dropped_at();

COMMENT ON FUNCTION set_enrollment_dropped_at() IS 'Sets dropped_at timestamp when enrollment status changes to DROPPED';