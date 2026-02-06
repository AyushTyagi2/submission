-- ============================================================================
-- File: 07_tables_auxiliary.sql
-- Purpose: Supporting tables - Fees, Documents, etc.
-- ============================================================================

-- Fees Transactions
CREATE TABLE fees_transactions (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT uuid_generate_v4() UNIQUE,
    student_id BIGINT NOT NULL,
    acad_session VARCHAR(10) NOT NULL,
    amount INTEGER NOT NULL,
    transaction_no VARCHAR(50) NOT NULL,
    transaction_date DATE NOT NULL,
    bank_name VARCHAR(100) NOT NULL,
    payment_mode VARCHAR(20) DEFAULT 'ONLINE',
    receipt_file VARCHAR(100),
    status VARCHAR(20) DEFAULT 'PENDING',
    verified_by VARCHAR(40),
    verified_at TIMESTAMPTZ,
    
    -- Audit fields
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    txn_no INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(40),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(40),
    
    CONSTRAINT fk_fees_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT valid_amount CHECK (amount > 0),
    CONSTRAINT valid_payment_mode CHECK (payment_mode IN ('ONLINE', 'CASH', 'CHEQUE', 'DD', 'NEFT'))
);

-- Comments
COMMENT ON TABLE fees_transactions IS 'Student fee payment records';
COMMENT ON COLUMN fees_transactions.payment_mode IS 'ONLINE, CASH, CHEQUE, DD, NEFT';
COMMENT ON COLUMN fees_transactions.status IS 'PENDING, VERIFIED, REJECTED';