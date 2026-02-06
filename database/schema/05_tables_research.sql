-- ============================================================================
-- File: 05_tables_research.sql
-- Purpose: PhD and research-related tables (DC, Supervisors, Progress)
-- ============================================================================

-- Doctoral Committees
CREATE TABLE doctoral_committees (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    student_id BIGINT NOT NULL,
    status dc_status NOT NULL DEFAULT 'ACTIVE',
    effective_from DATE NOT NULL,
    effective_to DATE,
    remarks TEXT,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_dc_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_dc UNIQUE (student_id, status, effective_from, is_deleted),
    CONSTRAINT valid_dc_dates CHECK (effective_to IS NULL OR effective_to > effective_from)
);

-- DC Members
CREATE TABLE dc_members (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    dc_id BIGINT NOT NULL,
    role dc_role NOT NULL,
    member_id BIGINT,
    is_external BOOLEAN NOT NULL DEFAULT FALSE,
    external_name VARCHAR(100),
    external_affiliation VARCHAR(200),
    external_contact TEXT,
    expertise TEXT,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_dcm_dc FOREIGN KEY (dc_id) REFERENCES doctoral_committees(id) ON DELETE CASCADE,
    CONSTRAINT fk_dcm_member FOREIGN KEY (member_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_member_type CHECK (
        (is_external = FALSE AND member_id IS NOT NULL AND external_name IS NULL) OR
        (is_external = TRUE AND member_id IS NULL AND external_name IS NOT NULL)
    ),
    CONSTRAINT uq_dc_member UNIQUE (dc_id, role, member_id, external_name, is_deleted)
);

-- Academic Milestones
CREATE TABLE academic_milestones (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    student_id BIGINT NOT NULL,
    dc_id BIGINT NOT NULL,
    milestone milestone_type NOT NULL,
    milestone_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'SCHEDULED',
    remarks TEXT,
    document_path TEXT,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_milestone_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_milestone_dc FOREIGN KEY (dc_id) REFERENCES doctoral_committees(id) ON DELETE CASCADE,
    CONSTRAINT uq_milestone UNIQUE (student_id, dc_id, milestone, is_deleted)
);

-- PhD Progress Reports
CREATE TABLE phd_progress_reports (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    student_id BIGINT NOT NULL,
    dc_member_id BIGINT NOT NULL,
    acad_session VARCHAR(10) NOT NULL,
    status VARCHAR(10) NOT NULL DEFAULT 'PENDING',
    is_satisfactory BOOLEAN,
    feedback TEXT,
    submitted_at TIMESTAMPTZ,
    reviewed_at TIMESTAMPTZ,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_report_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_report_dcmember FOREIGN KEY (dc_member_id) REFERENCES dc_members(id) ON DELETE CASCADE,
    CONSTRAINT uq_progress_report UNIQUE (student_id, dc_member_id, acad_session, is_deleted),
    CONSTRAINT valid_review_date CHECK (reviewed_at IS NULL OR reviewed_at >= submitted_at)
);

-- Student Supervisors
CREATE TABLE student_supervisors (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    student_id BIGINT NOT NULL,
    supervisor_id BIGINT NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT TRUE,
    from_date DATE NOT NULL DEFAULT CURRENT_DATE,
    to_date DATE,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_ss_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_ss_supervisor FOREIGN KEY (supervisor_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_student_supervisor UNIQUE (student_id, supervisor_id, is_deleted),
    CONSTRAINT valid_supervision_dates CHECK (to_date IS NULL OR to_date > from_date)
);

-- Comments
COMMENT ON TABLE doctoral_committees IS 'Doctoral committees for PhD students';
COMMENT ON TABLE dc_members IS 'Members of doctoral committees (internal and external)';
COMMENT ON TABLE academic_milestones IS 'Major academic milestones in PhD journey';
COMMENT ON TABLE phd_progress_reports IS 'Periodic progress reports submitted to DC members';
COMMENT ON TABLE student_supervisors IS 'Supervisor assignments for research students';

COMMENT ON COLUMN dc_members.role IS 'SU=Supervisor, CS=Co-Supervisor, ME=Member, EX=External';
COMMENT ON COLUMN academic_milestones.milestone IS 'PROPOSAL, COMPREHENSIVE, SYNOPSIS, DEFENSE, SUBMISSION';
COMMENT ON COLUMN student_supervisors.is_primary IS 'TRUE for primary supervisor, FALSE for co-supervisors';