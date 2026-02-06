INSERT INTO academic_calendar (
    acad_session, event_code, event_value, event_date, event_type, created_by
)
VALUES
('2023-24', 'SEM_START', 'Semester Begins', '2023-07-24', 'ACADEMIC', 'seed_script'),
('2023-24', 'MID_SEM',   'Mid Semester Exams', '2023-09-15', 'EXAM', 'seed_script');

INSERT INTO system_settings (
    setting_group, setting_name, is_json,
    value_text, description, is_public, created_by
)
VALUES (
    'ACADEMIC',
    'MAX_CREDITS_PER_SEM',
    FALSE,
    '27',
    'Maximum credits allowed per semester',
    TRUE,
    'seed_script'
);

INSERT INTO courses (
    code, title, ltp, status, author_id,
    frequency, has_lab, credits, created_by
)
SELECT
    'CS201',
    'Data Structures and Algorithms',
    '3-1-0',
    'AC',
    u.id,
    'S',
    FALSE,
    4.0,
    'seed_script'
FROM users u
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
WHERE c.code = 'CS201';

INSERT INTO course_categories (
    offering_id, degree, dept, category, for_entry_years, created_by
)
SELECT
    co.id,
    'BTech',
    'CSE',
    'PC',
    '2021,2022,2023',
    'seed_script'
FROM course_offerings co;


INSERT INTO course_instructors (
    offering_id, instructor_id,
    is_coordinator, created_by
)
SELECT
    co.id,
    u.id,
    TRUE,
    'seed_script'
FROM course_offerings co
JOIN users u ON u.login_id = 'advisor1';

INSERT INTO course_slot_timings (
    slot, week_day, start_time, end_time, room_number, created_by
)
VALUES
('A1', 1, '09:00', '09:50', 'LH-101', 'seed_script'),
('A1', 3, '09:00', '09:50', 'LH-101', 'seed_script');

INSERT INTO workflow_notes (
    entity_key, entity_name, note, created_by
)
SELECT
    c.id,
    'COURSE',
    'Course approved by academic council',
    'seed_script'
FROM courses c
WHERE c.code = 'CS201';
