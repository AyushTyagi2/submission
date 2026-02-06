-- ============================================================================
-- File: 01_enums.sql
-- Purpose: Define all ENUM types for type safety
-- ============================================================================

-- User roles in the system
CREATE TYPE user_role AS ENUM (
    'STU',      -- Student
    'FAC',      -- Faculty
    'ADM',      -- Administrator
    'STAFF'     -- Staff
);

-- Gender types
CREATE TYPE gender_type AS ENUM (
    'M',        -- Male
    'F',        -- Female
    'O'         -- Other
);

-- Degree types
CREATE TYPE degree_type AS ENUM (
    'BTech',    -- Bachelor of Technology
    'MTech',    -- Master of Technology
    'PhD',      -- Doctor of Philosophy
    'MSc',      -- Master of Science
    'BSc'       -- Bachelor of Science
);

-- Course status
CREATE TYPE course_status AS ENUM (
    'DR',       -- Draft
    'AC',       -- Active
    'AR',       -- Archived
    'OB'        -- Obsolete
);

-- Enrollment types
CREATE TYPE enrollment_type AS ENUM (
    'REGULAR',  -- Regular enrollment
    'AUDIT',    -- Audit (no credits)
    'CREDIT'    -- Credit transfer
);
--ALTER TYPE enrollment_type ADD VALUE IF NOT EXISTS 'INSAPPROVAL';
--ALTER TYPE enrollment_type ADD VALUE IF NOT EXISTS 'FADVAPPROVAL';
--ALTER TYPE enrollment_type ADD VALUE IF NOT EXISTS 'DROPPED';
--ALTER TYPE enrollment_type ADD VALUE IF NOT EXISTS 'REJECTED'




-- Enrollment status
CREATE TYPE enrollment_status AS ENUM (
    'ACTIVE',   -- Currently enrolled
    'DROPPED',  -- Dropped the course
    'COMPLETED' -- Completed the course
);

-- Grade types
CREATE TYPE grade_type AS ENUM (
    'A+', 'A', 'A-',
    'B+', 'B', 'B-',
    'C+', 'C', 'C-',
    'D', 'F',
    'W',        -- Withdrawn
    'I',        -- Incomplete
    'S',        -- Satisfactory
    'U',        -- Unsatisfactory
    'P'         -- Pass
);

-- Attendance status
CREATE TYPE attendance_status AS ENUM (
    'P',        -- Present
    'A',        -- Absent
    'L',        -- Late
    'E'         -- Excused
);

-- Milestone types for PhD students
CREATE TYPE milestone_type AS ENUM (
    'PROPOSAL',         -- Research proposal defense
    'COMPREHENSIVE',    -- Comprehensive exam
    'SYNOPSIS',         -- Synopsis submission
    'DEFENSE',          -- Thesis defense
    'SUBMISSION'        -- Final submission
);

-- Doctoral Committee roles
CREATE TYPE dc_role AS ENUM (
    'SU',       -- Supervisor
    'CS',       -- Co-Supervisor
    'ME',       -- Member
    'EX'        -- External Member
);

-- Doctoral Committee status
CREATE TYPE dc_status AS ENUM (
    'ACTIVE',   -- Currently active
    'INACTIVE', -- Temporarily inactive
    'COMPLETED' -- Completed (student graduated)
);

-- Student status
CREATE TYPE student_status AS ENUM (
    'ACTIVE',       -- Currently active
    'INACTIVE',     -- Temporarily inactive
    'GRADUATED',    -- Completed degree
    'WITHDRAWN',    -- Withdrawn from program
    'LOA'           -- Leave of Absence
);

-- Comments for documentation
COMMENT ON TYPE user_role IS 'System user roles';
COMMENT ON TYPE grade_type IS 'Academic grade values';
COMMENT ON TYPE enrollment_status IS 'Course enrollment status';
COMMENT ON TYPE student_status IS 'Overall student academic status';

