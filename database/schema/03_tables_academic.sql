-- ============================================================================
-- File: 03_tables_academic.sql
-- Purpose: Academic tables - Courses, Offerings, Calendar
-- ============================================================================

-- Academic calendar
CREATE TABLE academic_calendar (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    acad_session VARCHAR(10) NOT NULL,
    event_code VARCHAR(100) NOT NULL,
    event_value TEXT NOT NULL,
    event_date DATE,
    event_type VARCHAR(20) DEFAULT 'GENERAL',
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT uq_calendar_event UNIQUE (acad_session, event_code, is_deleted)
);

-- System settings
CREATE TABLE system_settings (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    setting_group VARCHAR(60) NOT NULL,
    setting_name VARCHAR(200) NOT NULL,
    is_json BOOLEAN NOT NULL DEFAULT FALSE,
    value_text TEXT,
    value_json JSONB,
    description TEXT,
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT uq_setting UNIQUE (setting_group, setting_name, is_deleted),
    CONSTRAINT chk_value_type CHECK (
        (is_json = TRUE AND value_json IS NOT NULL AND value_text IS NULL) OR
        (is_json = FALSE AND value_text IS NOT NULL AND value_json IS NULL)
    )
);

-- Courses master table
CREATE TABLE courses (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    code VARCHAR(20) NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    ltp VARCHAR(40),
    status course_status NOT NULL DEFAULT 'DR',
    author_id BIGINT,
    frequency CHAR(1) NOT NULL DEFAULT 'S',
    has_lab BOOLEAN NOT NULL DEFAULT FALSE,
    credits DECIMAL(3,1) NOT NULL,
    prerequisites VARCHAR(200),
    objectives TEXT,
    course_supersedes VARCHAR(100),
    course_overlaps VARCHAR(100),
    
    -- Structured course content (JSONB for querying)
    knowledge_proficiency JSONB DEFAULT '[]',
    modules JSONB DEFAULT '[]',
    teaching_methodology JSONB DEFAULT '[]',
    learning_outcomes JSONB DEFAULT '[]',
    evaluation_scheme JSONB DEFAULT '[]',
    reference_materials JSONB DEFAULT '[]',
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_course_author FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT valid_credits CHECK (credits > 0 AND credits <= 10),
    CONSTRAINT valid_frequency CHECK (frequency IN ('S', 'Y', 'B'))
);

-- Course offerings (instances per semester)
CREATE TABLE course_offerings (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    acad_session VARCHAR(10) NOT NULL,
    course_id BIGINT NOT NULL,
    status course_status NOT NULL DEFAULT 'AC',
    slot VARCHAR(10),
    section CHAR(2) NOT NULL DEFAULT 'A',
    dept_name VARCHAR(10),
    max_enrollment INTEGER DEFAULT 60,
    current_enrollment INTEGER DEFAULT 0,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_offering_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    CONSTRAINT uq_offering UNIQUE (course_id, acad_session, section, dept_name, is_deleted),
    CONSTRAINT valid_enrollment CHECK (current_enrollment >= 0 AND current_enrollment <= max_enrollment),
    CONSTRAINT valid_max_enrollment CHECK (max_enrollment > 0 AND max_enrollment <= 500)
);

-- Course categories (for curriculum requirements)
CREATE TABLE course_categories (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    offering_id BIGINT NOT NULL,
    degree degree_type NOT NULL,
    dept VARCHAR(4),
    category VARCHAR(4),
    for_entry_years VARCHAR(100),
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_category_offering FOREIGN KEY (offering_id) REFERENCES course_offerings(id) ON DELETE CASCADE,
    CONSTRAINT uq_category UNIQUE (offering_id, degree, dept, category, is_deleted)
);

-- Course instructors
CREATE TABLE course_instructors (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    offering_id BIGINT NOT NULL,
    instructor_id BIGINT NOT NULL,
    is_coordinator BOOLEAN NOT NULL DEFAULT FALSE,
    workload_percentage INTEGER DEFAULT 100,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_ci_offering FOREIGN KEY (offering_id) REFERENCES course_offerings(id) ON DELETE CASCADE,
    CONSTRAINT fk_ci_instructor FOREIGN KEY (instructor_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_instructor_offering UNIQUE (offering_id, instructor_id, is_deleted),
    CONSTRAINT valid_workload CHECK (workload_percentage BETWEEN 1 AND 100)
);

-- Course slot timings
CREATE TABLE course_slot_timings (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    slot VARCHAR(40) NOT NULL,
    week_day SMALLINT NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room_number VARCHAR(20),
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT uq_slot_timing UNIQUE (slot, week_day, start_time, is_deleted),
    CONSTRAINT valid_day CHECK (week_day BETWEEN 0 AND 6),
    CONSTRAINT valid_time CHECK (start_time < end_time)
);

-- Workflow notes
CREATE TABLE workflow_notes (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    entity_key INTEGER NOT NULL,
    entity_name VARCHAR(50) NOT NULL,
    note TEXT,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40)
);

-- Comments
COMMENT ON TABLE academic_calendar IS 'Academic calendar events and important dates';
COMMENT ON TABLE system_settings IS 'System-wide configuration settings';
COMMENT ON TABLE courses IS 'Course master data with curriculum details';
COMMENT ON TABLE course_offerings IS 'Specific course instances per semester/session';
COMMENT ON TABLE course_categories IS 'Course categorization for degree requirements (PC, PE, OE, etc.)';
COMMENT ON TABLE course_instructors IS 'Faculty assigned to course offerings';
COMMENT ON TABLE course_slot_timings IS 'Class schedule timings';

COMMENT ON COLUMN courses.ltp IS 'Lecture-Tutorial-Practical hours (e.g., 3-1-0)';
COMMENT ON COLUMN courses.frequency IS 'S=Semester, Y=Yearly, B=Both semesters';
COMMENT ON COLUMN course_offerings.slot IS 'Time slot code (e.g., A1, B2)';