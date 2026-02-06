INSERT INTO courses (
    code, title, ltp, status, author_id,
    frequency, has_lab, credits,
    prerequisites, objectives,
    created_by
)
SELECT
    v.code,
    v.title,
    v.ltp,
    'AC',
    u.id,
    v.frequency,
    v.has_lab,
    v.credits,
    v.prereq,
    v.objectives,
    'seed_script'
FROM users u
CROSS JOIN (
    VALUES
    ('CS209','Data Structures and Algorithms','3-1-0','S',FALSE,4.0,'CS101','Core data structures'),
    ('CS202','Discrete Mathematics','3-1-0','S',FALSE,4.0,NULL,'Mathematical foundations'),
    ('CS203','Computer Organization','3-0-1','S',TRUE,4.0,'CS101','Hardware fundamentals'),
    ('CS204','Operating Systems','3-1-0','S',FALSE,4.0,'CS201','OS design concepts'),
    ('CS205','Database Management Systems','3-0-1','S',TRUE,4.0,'CS207','Relational databases'),
    ('CS206','Software Engineering','3-1-0','S',FALSE,3.0,NULL,'Software lifecycle')
) AS v(code,title,ltp,frequency,has_lab,credits,prereq,objectives)
WHERE u.login_id = 'advisor1';
INSERT INTO course_offerings (
    acad_session, course_id, status,
    slot, section, dept_name, created_by
)
SELECT
    '2023-24',
    c.id,
    'AC',
    'A1',
    'A',
    'CSE',
    'seed_script'
FROM courses c
WHERE c.code IN ('CS209','CS202','CS203','CS204','CS205','CS206');

INSERT INTO course_categories (
    offering_id, degree, dept, category,
    for_entry_years, created_by
)
SELECT
    co.id,
    'BTech',
    'CSE',
    'PC',
    '2021,2022,2023',
    'seed_script'
FROM course_offerings co
JOIN courses c ON c.id = co.course_id;

INSERT INTO course_instructors (
    offering_id, instructor_id,
    is_coordinator, workload_percentage,
    created_by
)
SELECT
    co.id,
    u.id,
    TRUE,
    100,
    'seed_script'
FROM course_offerings co
JOIN users u ON u.login_id = 'advisor1';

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
JOIN users u ON u.login_id = '2023CSB1102';

