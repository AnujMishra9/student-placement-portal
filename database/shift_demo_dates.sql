-- shift_demo_dates.sql
-- Moves the demo data forward so that it looks "fresh" again as of today.
-- The seed used CURRENT_DATE on the day it was run, so after some weeks all
-- demo students look overdue. This script finds how many days have passed
-- and shifts every demo date by that many days.
--
-- Safe to run more than once (the second run shifts by 0 days).
-- Only demo accounts (@demo.com) and the two seed announcements are touched;
-- students you registered yourself are not changed.
--
-- Run:  psql -U postgres -d placement_portal -f database/shift_demo_dates.sql

DO $$
DECLARE
  shift_days INTEGER;
BEGIN
  -- Kabir was seeded with start_date = seed day - 35
  SELECT (CURRENT_DATE - (sp.start_date + 35))::int
    INTO shift_days
    FROM student_profiles sp
    JOIN users u ON u.id = sp.user_id
   WHERE u.email = 'kabir@demo.com';

  IF shift_days IS NULL OR shift_days <= 0 THEN
    RAISE NOTICE 'Nothing to shift (shift_days = %).', shift_days;
    RETURN;
  END IF;

  RAISE NOTICE 'Shifting demo dates forward by % days.', shift_days;

  UPDATE student_profiles
     SET start_date  = start_date  + shift_days,
         target_date = target_date + shift_days
   WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@demo.com');

  UPDATE topic_deadlines
     SET due_date = due_date + shift_days
   WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@demo.com');

  UPDATE student_progress
     SET solved_at = solved_at + shift_days
   WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@demo.com');

  UPDATE custom_tasks
     SET due_date = due_date + shift_days
   WHERE student_id IN (SELECT id FROM users WHERE email LIKE '%@demo.com');

  UPDATE feedback
     SET created_on = created_on + shift_days
   WHERE student_id IN (SELECT id FROM users WHERE email LIKE '%@demo.com');

  UPDATE sessions
     SET session_date = session_date + shift_days
   WHERE student_id IN (SELECT id FROM users WHERE email LIKE '%@demo.com');

  UPDATE announcements
     SET created_on = created_on + shift_days
   WHERE title IN ('Welcome to the portal', 'Mentors: review at-risk students');
END $$;

-- Quick check: overdue topics and last activity for each demo student
SELECT u.name,
       (SELECT COUNT(*) FROM topic_deadlines d
         WHERE d.user_id = u.id AND d.due_date < CURRENT_DATE) AS overdue_topics,
       (SELECT MAX(solved_at) FROM student_progress s
         WHERE s.user_id = u.id) AS last_active
  FROM users u
 WHERE u.email LIKE '%@demo.com' AND u.role = 'student'
 ORDER BY u.name;
