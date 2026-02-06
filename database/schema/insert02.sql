INSERT INTO person (
    org_id, gender, dept_name, year_of_entry,
    degree, category, current_status,
    date_of_birth, phone, address, created_by
)
VALUES (
    '2023CSB1108',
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

INSERT INTO person (
    org_id, gender, dept_name, year_of_entry,
    degree, category, current_status,
    date_of_birth, phone, address, created_by
)
VALUES (
    '2022CSB1045',
    'F',
    'CSE',
    '2022',
    'BTech',
    'OBC',
    'ACTIVE',
    '2004-08-20',
    '+91-9123456789',
    'Hostel-3, IIT Ropar',
    'seed_script'
);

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
    '2023CSB1108',
    '$2b$10$dummyhashedpassword',
    '2023csb1108@iitrpr.ac.in',
    'Aarav',
    'Sharma',
    'STU',
    p.id,
    'seed_script'
FROM person p
WHERE p.org_id = '2023CSB1108';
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
    '2022CSB1045',
    '$2b$10$dummyhashedpassword',
    '2022csb1045@iitrpr.ac.in',
    'Neha',
    'Verma',
    'STU',
    p.id,
    'seed_script'
FROM person p
WHERE p.org_id = '2022CSB1045';

INSERT INTO person (
    org_id,
    gender,
    dept_name,
    degree,
    current_status,
    phone,
    address,
    created_by
)
VALUES (
    'EMP_CSE_001',
    'M',
    'CSE',
    'PhD',
    'ACTIVE',
    '+91-9000000001',
    'Faculty Housing, IIT Ropar',
    'seed_script'
);

INSERT INTO person (
    org_id,
    gender,
    dept_name,
    degree,
    current_status,
    phone,
    address,
    created_by
)
VALUES (
    'EMP_CSE_002',
    'F',
    'CSE',
    'PhD',
    'ACTIVE',
    '+91-9000000002',
    'Faculty Housing, IIT Ropar',
    'seed_script'
);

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
    'advisor1',
    '$2b$10$dummyhashedpassword',
    'advisor1@iitrpr.ac.in',
    'Rakesh',
    'Kumar',
    'FAC',
    p.id,
    'seed_script'
FROM person p
WHERE p.org_id = 'EMP_CSE_001';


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
    'advisor2',
    '$2b$10$dummyhashedpassword',
    'advisor2@iitrpr.ac.in',
    'Anita',
    'Sharma',
    'FAC',
    p.id,
    'seed_script'
FROM person p
WHERE p.org_id = 'EMP_CSE_002';


INSERT INTO batch_advisors (
    user_id,
    year_of_entry,
    for_degree,
    created_by
)
SELECT
    u.id,
    '2023',
    'BTech',
    'seed_script'
FROM users u
WHERE u.login_id = 'advisor1';

INSERT INTO batch_advisors (
    user_id,
    year_of_entry,
    for_degree,
    created_by
)
SELECT
    u.id,
    '2022',
    'BTech',
    'seed_script'
FROM users u
WHERE u.login_id = 'advisor2';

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
    '2023csb1102',
    '$2b$10$wOTDhB8ECMXlzlg5cnDuR.ojTRpFhUW38IXIkj5NBDjXLTYtJYTpi',
    '2023csb1102@iitrpr.ac.in',
    'Aarav',
    'Sharma',
    'STU',
    p.id,
    'seed_script'
FROM person p
WHERE p.org_id = '2023CSB1108';


UPDATE courses
SET ltp = ''
WHERE course.id = '';
