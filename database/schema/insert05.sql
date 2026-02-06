INSERT INTO person (
    org_id,
    gender,
    dept_name,
    year_of_entry,
    degree,
    category,
    current_status,
    date_of_birth,
    phone,
    address,
    created_by
)
VALUES
('INS001', 'M', 'CSE', '2010', 'PhD', 'GEN', 'ACTIVE', '1982-03-15', '+91-9811111111', 'Faculty Quarters, IIT', 'seed_script'),
('INS002', 'F', 'CSE', '2012', 'PhD', 'GEN', 'ACTIVE', '1985-07-22', '+91-9822222222', 'Faculty Quarters, IIT', 'seed_script'),
('INS003', 'M', 'CSE', '2014', 'MTech', 'GEN', 'ACTIVE', '1987-01-10', '+91-9833333333', 'Faculty Quarters, IIT', 'seed_script'),
('INS004', 'F', 'CSE', '2011', 'PhD', 'GEN', 'ACTIVE', '1983-11-05', '+91-9844444444', 'Faculty Quarters, IIT', 'seed_script'),
('INS005', 'M', 'CSE', '2015', 'MTech', 'GEN', 'ACTIVE', '1989-06-18', '+91-9855555555', 'Faculty Quarters, IIT', 'seed_script'),
('INS006', 'F', 'CSE', '2016', 'PhD', 'GEN', 'ACTIVE', '1990-09-27', '+91-9866666666', 'Faculty Quarters, IIT', 'seed_script');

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
    p.org_id,
    '$2b$10$wOTDhB8ECMXlzlg5cnDuR.ojTRpFhUW38IXIkj5NBDjXLTYtJYTpi',
    LOWER(p.org_id) || '@iitrpr.ac.in',
    CASE p.org_id
        WHEN 'INS001' THEN 'Amit'
        WHEN 'INS002' THEN 'Neha'
        WHEN 'INS003' THEN 'Rahul'
        WHEN 'INS004' THEN 'Priya'
        WHEN 'INS005' THEN 'Sandeep'
        WHEN 'INS006' THEN 'Kavita'
    END,
    CASE p.org_id
        WHEN 'INS001' THEN 'Verma'
        WHEN 'INS002' THEN 'Sharma'
        WHEN 'INS003' THEN 'Gupta'
        WHEN 'INS004' THEN 'Mehta'
        WHEN 'INS005' THEN 'Singh'
        WHEN 'INS006' THEN 'Iyer'
    END,
    'FAC',
    p.id,
    'seed_script'
FROM person p
WHERE p.org_id LIKE 'INS%';
