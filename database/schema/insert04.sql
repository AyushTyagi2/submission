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
    'REGULAR',
    'ACTIVE',
    'seed_script'
FROM course_offerings co
JOIN courses c ON c.id = co.course_id
JOIN users u ON u.login_id = '2023CSB1108'
WHERE
    c.code = 'CS201'
    AND co.acad_session = '2023-24'
    AND co.section = 'A';


INSERT INTO student_attendance (
    enrollment_id,
    attendance_date,
    status,
    marked_by,
    created_by
)
SELECT
    ce.id,
    '2023-08-01',
    'P',
    'advisor1',
    'seed_script'
FROM course_enrollments ce
JOIN users u ON u.id = ce.student_id
WHERE u.login_id = '2023CSB1108';

INSERT INTO student_attendance (
    enrollment_id,
    attendance_date,
    status,
    marked_by,
    created_by
)
SELECT
    ce.id,
    '2023-08-03',
    'A',
    'advisor1',
    'seed_script'
FROM course_enrollments ce
JOIN users u ON u.id = ce.student_id
WHERE u.login_id = '2023CSB1108';


INSERT INTO student_credits (
    student_id,
    acad_session,
    sgpa,
    cgpa,
    credits_registered,
    credits_earned,
    credits_earned_total,
    created_by
)
SELECT
    u.id,
    '2023-24',
    9.0,
    8.97,
    20.00,
    20,
    80,
    'seed_script'
FROM users u
WHERE u.login_id = '2023CSB1108';

