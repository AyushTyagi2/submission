INSERT INTO courses (
    code, title, ltp, status, author_id,
    frequency, has_lab, credits,
    prerequisites, objectives,
    created_by
)
SELECT
    'CS215',
    'Advanced Compiler Design',
    '3-1-0',
    'AC',
    u.id,
    'S',
    FALSE,
    4.0,
    'CS211',
    'Advanced topics in compiler optimization and code generation',
    'seed_script'
FROM users u
WHERE u.login_id = 'INS001';

INSERT INTO course_offerings (
    acad_session, course_id, status,
    slot, section, dept_name, created_by
)
SELECT
    '2023-24',
    c.id,
    'AC',
    'C1',
    'A',
    'CSE',
    'seed_script'
FROM courses c
WHERE c.code = 'CS215';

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
JOIN users u ON u.login_id = 'INS001'
WHERE c.code = 'CS215';

INSERT INTO course_enrollments (
    course_offering_id,
    student_id,
    enrollment_type,
    enrollment_status,
    created_by
)
SELECT
    co.id,
    stu.id,
    'INSAPPROVAL',
    'ACTIVE',
    'seed_script'
FROM course_offerings co
JOIN courses c ON c.id = co.course_id
JOIN users stu ON stu.login_id = '2023CSB1108'
WHERE c.code = 'CS215';

SELECT id, login_id, is_deleted
FROM users
WHERE login_id = 'ins001@iirpr.ac.in';
