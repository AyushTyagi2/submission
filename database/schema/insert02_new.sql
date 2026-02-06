-- Insert person (ONCE)
INSERT INTO person (
    org_id, gender, dept_name, year_of_entry,
    degree, category, current_status,
    date_of_birth, phone, address, created_by
)
VALUES (
    '2023CSB1102',
    'M',
    'CSE',
    '2023',
    'BTech',
    'GEN',
    'ACTIVE',
    '2005-04-12',
    '+91-9876543210',
    'Hostel-5, IIT Ropar',
    'seed_script'
);

-- Insert user with REAL bcrypt hash
INSERT INTO users (
    login_id,
    password_hashed,
    email,
    first_name,
    last_name,
    role,
    person_id,
    created_by
)
SELECT
    '2023CSB1102',
    '$2b$10$wOTDhB8ECMXlzlg5cnDuR.ojTRpFhUW38IXIkj5NBDjXLTYtJYTpi',
    '2023CSB1102@iitrpr.ac.in',
    'Aarav',
    'Sharma',
    'STU',
    p.id,
    'seed_script'
FROM person p
WHERE p.org_id = '2023CSB1102';
