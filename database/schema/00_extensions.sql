-- ============================================================================
-- File: 00_extensions.sql
-- Purpose: Enable required PostgreSQL extensions
-- ============================================================================


-- UUID support for unique identifiers
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Cryptographic functions for password hashing
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Full-text search capabilities (if needed)
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Additional date/time functions
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- Comments
COMMENT ON EXTENSION "uuid-ossp" IS 'UUID generation functions';
COMMENT ON EXTENSION "pgcrypto" IS 'Cryptographic functions for password hashing';
COMMENT ON EXTENSION "pg_trgm" IS 'Trigram matching for fuzzy text search';
COMMENT ON EXTENSION "btree_gist" IS 'Additional index types for date ranges';