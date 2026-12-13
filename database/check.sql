-- =====================================================================
--  CHECK QUERIES  -  run these to SEE how the tables connect.
--  (Read each query and try to understand the JOINs. This is SQL practice.)
-- =====================================================================

-- 1. What does the company need?  (company -> requirements -> topic -> skill area)
SELECT c.name AS company, a.name AS skill_area, t.name AS topic, cr.required_count
FROM companies c
JOIN company_requirements cr ON cr.company_id = c.id
JOIN topics t                ON t.id = cr.topic_id
JOIN skill_areas a           ON a.id = t.area_id
WHERE c.name = 'Amazon'
ORDER BY cr.sort_order;

-- 2. How many questions are in the bank for each topic?
SELECT a.name AS skill_area, t.name AS topic, COUNT(q.id) AS questions_in_bank
FROM topics t
JOIN skill_areas a ON a.id = t.area_id
LEFT JOIN questions q ON q.topic_id = t.id
GROUP BY a.name, t.name
ORDER BY a.name, t.name;

-- 3. Students, their mentor and their target company
SELECT s.name AS student, m.name AS mentor, c.name AS target_company, sp.target_date
FROM users s
JOIN student_profiles sp ON sp.user_id = s.id
JOIN companies c         ON c.id = sp.company_id
LEFT JOIN users m        ON m.id = s.mentor_id
ORDER BY s.name;

-- 4. Progress of ONE student, topic by topic (change the email to try others)
SELECT t.name AS topic, cr.required_count AS required,
       COUNT(sp2.question_id) AS solved
FROM users u
JOIN student_profiles sp   ON sp.user_id = u.id
JOIN company_requirements cr ON cr.company_id = sp.company_id
JOIN topics t              ON t.id = cr.topic_id
LEFT JOIN questions q      ON q.topic_id = t.id
LEFT JOIN student_progress sp2 ON sp2.question_id = q.id AND sp2.user_id = u.id
WHERE u.email = 'kabir@demo.com'
GROUP BY t.name, cr.required_count, cr.sort_order
ORDER BY cr.sort_order;

-- 5. Overdue topic deadlines (due date passed)
SELECT u.name AS student, t.name AS topic, d.due_date, CURRENT_DATE - d.due_date AS days_overdue
FROM topic_deadlines d
JOIN users u  ON u.id = d.user_id
JOIN topics t ON t.id = d.topic_id
WHERE d.due_date < CURRENT_DATE
ORDER BY days_overdue DESC
LIMIT 10;

-- 6. Inactive students (no question solved in the last 7 days)
SELECT u.name, MAX(p.solved_at) AS last_active, CURRENT_DATE - MAX(p.solved_at) AS days_inactive
FROM users u
LEFT JOIN student_progress p ON p.user_id = u.id
WHERE u.role = 'student'
GROUP BY u.name
HAVING MAX(p.solved_at) IS NULL OR MAX(p.solved_at) < CURRENT_DATE - 7;

-- 7. Which company do most students target?
SELECT c.name AS company, COUNT(*) AS students
FROM student_profiles sp
JOIN companies c ON c.id = sp.company_id
GROUP BY c.name
ORDER BY students DESC;
