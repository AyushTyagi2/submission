-- ============================================================================
-- File: 04_tables_enrollment.sql
-- Purpose: Enrollment, Attendance, and Grading tables
-- ============================================================================

-- Course enrollments
CREATE TABLE course_enrollments (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    course_offering_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    enrollment_type enrollment_type NOT NULL DEFAULT 'REGULAR',
    enrollment_status enrollment_status NOT NULL DEFAULT 'ACTIVE',
    grade grade_type,
    current_score DECIMAL(5,2),
    final_score DECIMAL(5,2),
    remarks TEXT,
    enrolled_at TIMESTAMPTZ DEFAULT NOW(),
    dropped_at TIMESTAMPTZ,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_enroll_offering FOREIGN KEY (course_offering_id) REFERENCES course_offerings(id) ON DELETE CASCADE,
    CONSTRAINT fk_enroll_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_enrollment UNIQUE (student_id, course_offering_id, is_deleted),
    CONSTRAINT valid_scores CHECK (
        (current_score IS NULL OR current_score BETWEEN 0 AND 100) AND
        (final_score IS NULL OR final_score BETWEEN 0 AND 100)
    ),
    CONSTRAINT valid_drop_date CHECK (dropped_at IS NULL OR dropped_at >= enrolled_at)
);

-- Student attendance
CREATE TABLE student_attendance (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    enrollment_id BIGINT NOT NULL,
    attendance_date DATE NOT NULL,
    status attendance_status NOT NULL DEFAULT 'P',
    remarks VARCHAR(500),
    marked_by VARCHAR(40),
    marked_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_attendance_enrollment FOREIGN KEY (enrollment_id) REFERENCES course_enrollments(id) ON DELETE CASCADE,
    CONSTRAINT uq_attendance UNIQUE (enrollment_id, attendance_date, is_deleted),
    CONSTRAINT valid_attendance_date CHECK (attendance_date <= CURRENT_DATE)
);

-- Attendance photos (for AI-based marking)
CREATE TABLE attendance_photos (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    offering_id BIGINT NOT NULL,
    attendance_date DATE NOT NULL,
    file_name VARCHAR(200) NOT NULL,
    file_path TEXT NOT NULL,
    status VARCHAR(15) NOT NULL DEFAULT 'PENDING',
    processed_at TIMESTAMPTZ,
    detected_faces_count INTEGER DEFAULT 0,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_photo_offering FOREIGN KEY (offering_id) REFERENCES course_offerings(id) ON DELETE CASCADE,
    CONSTRAINT uq_attendance_photo UNIQUE (offering_id, attendance_date, file_name, is_deleted),
    CONSTRAINT valid_faces_count CHECK (detected_faces_count >= 0)
);

-- Student credits and GPA tracking
CREATE TABLE student_credits (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    student_id BIGINT NOT NULL,
    acad_session VARCHAR(10) NOT NULL,
    cgpa DECIMAL(4,2) NOT NULL DEFAULT 0.00,
    sgpa DECIMAL(4,2) NOT NULL DEFAULT 0.00,
    credits_earned DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    credits_registered DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    credits_earned_total DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_credits_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_student_session UNIQUE (student_id, acad_session, is_deleted),
    CONSTRAINT valid_gpa CHECK (cgpa BETWEEN 0 AND 10 AND sgpa BETWEEN 0 AND 10),
    CONSTRAINT valid_credits CHECK (
        credits_earned >= 0 AND 
        credits_registered >= 0 AND 
        credits_earned_total >= 0 AND
        credits_earned <= credits_registered
    )
);

-- Comments
COMMENT ON TABLE course_enrollments IS 'Student enrollments in course offerings';
COMMENT ON TABLE student_attendance IS 'Daily attendance records for enrolled students';
COMMENT ON TABLE attendance_photos IS 'Photos used for AI-based attendance marking';
COMMENT ON TABLE student_credits IS 'Semester-wise credit and GPA tracking';

COMMENT ON COLUMN course_enrollments.enrollment_type IS 'REGULAR (for credit), AUDIT (no credit), CREDIT (transfer)';
COMMENT ON COLUMN course_enrollments.enrollment_status IS 'ACTIVE, DROPPED, or COMPLETED';
COMMENT ON COLUMN student_attendance.status IS 'P=Present, A=Absent, L=Late, E=Excused';
COMMENT ON COLUMN student_credits.cgpa IS 'Cumulative Grade Point Average';
COMMENT ON COLUMN student_credits.sgpa IS 'Semester Grade Point Average';