-- ============================================================================
-- File: 06_tables_feedback.sql
-- Purpose: Feedback and evaluation system tables
-- ============================================================================

-- Feedback Forms
CREATE TABLE feedback_forms (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    form_name VARCHAR(50) NOT NULL,
    form_type VARCHAR(45) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    description TEXT,
    valid_from DATE,
    valid_to DATE,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT uq_feedback_form UNIQUE (form_name, form_type, is_active, is_deleted),
    CONSTRAINT valid_form_dates CHECK (valid_to IS NULL OR valid_to > valid_from)
);

-- Feedback Questions
CREATE TABLE feedback_questions (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    form_id BIGINT NOT NULL,
    question TEXT NOT NULL,
    answer_options JSONB,
    is_optional BOOLEAN NOT NULL DEFAULT FALSE,
    is_multi_answer BOOLEAN NOT NULL DEFAULT FALSE,
    is_text BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER DEFAULT 0,
    question_category VARCHAR(50),
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_question_form FOREIGN KEY (form_id) REFERENCES feedback_forms(id) ON DELETE CASCADE,
    CONSTRAINT uq_form_question UNIQUE (form_id, question, is_deleted),
    CONSTRAINT valid_display_order CHECK (display_order >= 0)
);

-- Course Instructor Feedback
CREATE TABLE course_instructor_feedback (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    instructor_id BIGINT NOT NULL,
    question_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    feedback TEXT NOT NULL,
    rating INTEGER,
    submission_id UUID NOT NULL,
    acad_session VARCHAR(10) NOT NULL,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_cif_instructor FOREIGN KEY (instructor_id) REFERENCES course_instructors(id) ON DELETE CASCADE,
    CONSTRAINT fk_cif_question FOREIGN KEY (question_id) REFERENCES feedback_questions(id) ON DELETE CASCADE,
    CONSTRAINT fk_cif_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT valid_rating CHECK (rating IS NULL OR rating BETWEEN 1 AND 5)
);

-- Student Feedback Status
CREATE TABLE student_feedback_status (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    feedback_form_id BIGINT NOT NULL,
    course_instructor_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    is_submitted BOOLEAN NOT NULL DEFAULT FALSE,
    submission_id UUID,
    submitted_at TIMESTAMPTZ,
    reminder_sent_count INTEGER DEFAULT 0,
    last_reminder_at TIMESTAMPTZ,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_sfs_form FOREIGN KEY (feedback_form_id) REFERENCES feedback_forms(id) ON DELETE CASCADE,
    CONSTRAINT fk_sfs_instructor FOREIGN KEY (course_instructor_id) REFERENCES course_instructors(id) ON DELETE CASCADE,
    CONSTRAINT fk_sfs_student FOREIGN KEY (student_id) REFERENCES course_enrollments(id) ON DELETE CASCADE,
    CONSTRAINT uq_feedback_status UNIQUE (course_instructor_id, student_id, feedback_form_id, is_deleted),
    CONSTRAINT valid_reminder_count CHECK (reminder_sent_count >= 0)
);

-- Comments
COMMENT ON TABLE feedback_forms IS 'Feedback form templates for various types of evaluations';
COMMENT ON TABLE feedback_questions IS 'Questions belonging to feedback forms';
COMMENT ON TABLE course_instructor_feedback IS 'Student feedback responses for course instructors';
COMMENT ON TABLE student_feedback_status IS 'Tracking of feedback submission status per student';

COMMENT ON COLUMN feedback_questions.answer_options IS 'JSON array of predefined answer options (for MCQ/rating)';
COMMENT ON COLUMN feedback_questions.is_text IS 'TRUE if open-ended text response expected';
COMMENT ON COLUMN course_instructor_feedback.submission_id IS 'Groups all responses from one submission';
COMMENT ON COLUMN student_feedback_status.reminder_sent_count IS 'Number of email reminders sent';