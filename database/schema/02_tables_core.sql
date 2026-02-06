-- ============================================================================
-- File: 02_tables_core.sql
-- Purpose: Core tables - Users and Person profiles
-- ============================================================================

-- Person table - Extended profile information
CREATE TABLE person (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    org_id VARCHAR(40) NOT NULL UNIQUE,
    gender gender_type,
    dept_name VARCHAR(10) NOT NULL,
    year_of_entry CHAR(4),
    degree degree_type,
    category VARCHAR(10),
    current_status student_status,
    date_of_birth DATE,
    phone VARCHAR(20),
    address TEXT,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    -- Constraints
    CONSTRAINT valid_year_of_entry CHECK (year_of_entry ~ '^\d{4}$'),
    CONSTRAINT valid_phone CHECK (phone ~ '^[0-9+\-\s()]+$' OR phone IS NULL)
);

-- Users table - Authentication and user management
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    login_id VARCHAR(40) NOT NULL UNIQUE,
    password_hashed TEXT NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role user_role NOT NULL,
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    last_login_at TIMESTAMPTZ,
    failed_login_attempts INTEGER DEFAULT 0,
    person_id BIGINT,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    -- Constraints
    CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT valid_failed_attempts CHECK (failed_login_attempts BETWEEN 0 AND 10),
    CONSTRAINT fk_users_person FOREIGN KEY (person_id) REFERENCES person(id) ON DELETE SET NULL
);

-- Password reset keys
CREATE TABLE password_reset_keys (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    login_id VARCHAR(40) NOT NULL,
    reset_key VARCHAR(40) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    is_used BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT valid_expiry CHECK (expires_at > created_at)
);

-- Known faces for attendance (facial recognition)
CREATE TABLE known_faces (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    user_id BIGINT NOT NULL,
    face_encoding TEXT NOT NULL,
    photo_path TEXT NOT NULL,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_face_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Batch advisors
CREATE TABLE batch_advisors (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    user_id BIGINT NOT NULL,
    year_of_entry CHAR(4) NOT NULL,
    for_degree degree_type NOT NULL,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_advisor_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_batch_advisor UNIQUE (user_id, year_of_entry, for_degree, is_deleted)
);

-- User documents
CREATE TABLE user_documents (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    user_id BIGINT NOT NULL,
    category VARCHAR(20) NOT NULL,
    description TEXT,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size INTEGER,
    mime_type VARCHAR(100),
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_doc_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT valid_file_size CHECK (file_size > 0 OR file_size IS NULL)
);

-- Comments
COMMENT ON TABLE person IS 'Extended profile information for students and faculty';
COMMENT ON TABLE users IS 'Core user authentication and access control';
COMMENT ON TABLE password_reset_keys IS 'Temporary keys for password reset functionality';
COMMENT ON TABLE known_faces IS 'Facial recognition data for automated attendance';
COMMENT ON TABLE batch_advisors IS 'Faculty advisors assigned to student batches';
COMMENT ON TABLE user_documents IS 'User uploaded documents (certificates, etc.)';

COMMENT ON COLUMN users.login_id IS 'Unique login identifier (e.g., employee ID, student ID)';
COMMENT ON COLUMN users.failed_login_attempts IS 'Counter for failed login attempts, auto-locks at 10';
COMMENT ON COLUMN person.org_id IS 'Organizational ID (e.g., 2024CS001)';