INSERT INTO courses (
    code, title, ltp, status, author_id,
    frequency, has_lab, credits,
    prerequisites, objectives,
    created_by
)



SELECT
    'CS210',
    'Compiler Design',
    '3-1-0',
    'AC',
    u.id,
    'S',
    FALSE,
    4.0,
    'CS203',
    'Introduction to compiler phases and design techniques',
    'seed_script'
FROM users u
WHERE u.login_id = 'advisor1';


UPDATE courses
SET ltp = '3-1-0-5-3'
WHERE code = 'CS210';

INSERT INTO course_instructors (
    offering_id,
    instructor_id,
    is_coordinator,
    workload_percentage,
    created_by
)
SELECT
    co.id,
    u.id,
    TRUE,
    100,
    'seed_script'
FROM course_offerings co
JOIN courses c ON c.id = co.course_id
JOIN users u ON u.login_id = 'advisor1'
WHERE c.code = 'CS210';


INSERT INTO course_offerings (
    acad_session, course_id, status,
    slot, section, dept_name, created_by
)
SELECT
    '2023-24',
    c.id,
    'AC',
    'B1',
    'A',
    'CSE',
    'seed_script'
FROM courses c
WHERE c.code = 'CS210';

INSERT INTO course_enrollments (
    course_offering_id,
    student_id,
    enrollment_type,
    enrollment_status,
    created_by
)
SELECT
    co.id,
    u.id,
    'INSAPPROVAL',
    'ACTIVE',
    'seed_script'
FROM course_offerings co
JOIN users u ON u.login_id = '2023CSB1102'
JOIN courses c ON c.id = co.course_id
WHERE c.code = 'CS210';
