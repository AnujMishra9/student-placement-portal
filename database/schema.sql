-- =====================================================================
--  Student Placement Preparation Portal  -  DATABASE SCHEMA (PostgreSQL)
--  Run this file FIRST. It deletes old tables and creates fresh ones.
-- =====================================================================

DROP TABLE IF EXISTS question_suggestions CASCADE;
DROP TABLE IF EXISTS announcements        CASCADE;
DROP TABLE IF EXISTS sessions             CASCADE;
DROP TABLE IF EXISTS feedback             CASCADE;
DROP TABLE IF EXISTS custom_tasks         CASCADE;
DROP TABLE IF EXISTS topic_notes          CASCADE;
DROP TABLE IF EXISTS topic_deadlines      CASCADE;
DROP TABLE IF EXISTS student_progress     CASCADE;
DROP TABLE IF EXISTS student_levels       CASCADE;
DROP TABLE IF EXISTS student_profiles     CASCADE;
DROP TABLE IF EXISTS resources            CASCADE;
DROP TABLE IF EXISTS questions            CASCADE;
DROP TABLE IF EXISTS company_requirements CASCADE;
DROP TABLE IF EXISTS topics               CASCADE;
DROP TABLE IF EXISTS skill_areas          CASCADE;
DROP TABLE IF EXISTS companies            CASCADE;
DROP TABLE IF EXISTS users                CASCADE;

-- ---------------------------------------------------------------------
-- 1. USERS  (student, mentor, admin all live in one table, role decides)
-- ---------------------------------------------------------------------
CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL UNIQUE,
    password_hash TEXT         NOT NULL,
    role          VARCHAR(10)  NOT NULL CHECK (role IN ('student', 'mentor', 'admin')),
    status        VARCHAR(10)  NOT NULL DEFAULT 'active'
                  CHECK (status IN ('active', 'pending', 'blocked')),
    -- only used for students: which mentor looks after this student
    mentor_id     INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- 2. CONTENT (admin manages this)
--    company --< company_requirements >-- topic --< question
--    skill_area --< topic
-- ---------------------------------------------------------------------
CREATE TABLE companies (
    id   SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    note TEXT NOT NULL DEFAULT ''
);

CREATE TABLE skill_areas (                 -- DSA, Aptitude, Development ...
    id   SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE topics (                      -- Arrays, Linked List, Percentages ...
    id      SERIAL PRIMARY KEY,
    area_id INTEGER NOT NULL REFERENCES skill_areas(id) ON DELETE CASCADE,
    name    VARCHAR(100) NOT NULL UNIQUE
);

-- Many-to-many between companies and topics.
-- required_count = how many questions this company needs from this topic.
CREATE TABLE company_requirements (
    company_id     INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    topic_id       INTEGER NOT NULL REFERENCES topics(id)    ON DELETE CASCADE,
    required_count INTEGER NOT NULL CHECK (required_count > 0),
    sort_order     INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (company_id, topic_id)
);

CREATE TABLE questions (
    id         SERIAL PRIMARY KEY,
    topic_id   INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
    title      VARCHAR(255) NOT NULL,
    difficulty VARCHAR(10)  NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    platform   VARCHAR(50)  NOT NULL DEFAULT 'Practice',
    link       TEXT         NOT NULL DEFAULT ''
);

CREATE TABLE resources (
    id       SERIAL PRIMARY KEY,
    topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
    title    VARCHAR(255) NOT NULL,
    type     VARCHAR(20)  NOT NULL DEFAULT 'Article',
    link     TEXT         NOT NULL
);

-- ---------------------------------------------------------------------
-- 3. STUDENT DATA
-- ---------------------------------------------------------------------
CREATE TABLE student_profiles (            -- one row per student (after onboarding)
    user_id      INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    company_id   INTEGER REFERENCES companies(id) ON DELETE SET NULL,
    start_date   DATE NOT NULL DEFAULT CURRENT_DATE,
    target_date  DATE NOT NULL,
    resume_link  TEXT NOT NULL DEFAULT '',
    project_link TEXT NOT NULL DEFAULT ''
);

CREATE TABLE student_levels (              -- student's current level in each skill area
    user_id INTEGER NOT NULL REFERENCES users(id)       ON DELETE CASCADE,
    area_id INTEGER NOT NULL REFERENCES skill_areas(id) ON DELETE CASCADE,
    level   VARCHAR(15) NOT NULL DEFAULT 'Beginner'
            CHECK (level IN ('Beginner', 'Intermediate', 'Advanced')),
    PRIMARY KEY (user_id, area_id)
);

-- Many-to-many between students and questions: a row means "solved".
CREATE TABLE student_progress (
    user_id     INTEGER NOT NULL REFERENCES users(id)     ON DELETE CASCADE,
    question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    solved_at   DATE NOT NULL DEFAULT CURRENT_DATE,
    PRIMARY KEY (user_id, question_id)
);

CREATE TABLE topic_deadlines (
    id       SERIAL PRIMARY KEY,
    user_id  INTEGER NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
    topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
    due_date DATE NOT NULL,
    UNIQUE (user_id, topic_id)
);

CREATE TABLE topic_notes (
    user_id  INTEGER NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
    topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
    note     TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (user_id, topic_id)
);

-- ---------------------------------------------------------------------
-- 4. MENTOR  <->  STUDENT
-- ---------------------------------------------------------------------
CREATE TABLE custom_tasks (                -- "build a portfolio page", "update resume" ...
    id         SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mentor_id  INTEGER REFERENCES users(id) ON DELETE SET NULL,
    title      VARCHAR(255) NOT NULL,
    note       TEXT NOT NULL DEFAULT '',
    due_date   DATE NOT NULL,
    done       BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE feedback (
    id         SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mentor_id  INTEGER REFERENCES users(id) ON DELETE SET NULL,
    type       VARCHAR(20) NOT NULL DEFAULT 'Advice'
               CHECK (type IN ('Advice', 'Resume review', 'Project review')),
    rating     SMALLINT NOT NULL DEFAULT 0 CHECK (rating BETWEEN 0 AND 5),
    message    TEXT NOT NULL,
    created_on DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE sessions (                    -- 1-on-1 meetings
    id           SERIAL PRIMARY KEY,
    student_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mentor_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
    session_date DATE NOT NULL,
    session_time VARCHAR(5) NOT NULL,      -- 'HH:MM'
    note         TEXT NOT NULL DEFAULT ''
);

-- Mentor suggests a question, admin approves it into the question bank.
CREATE TABLE question_suggestions (
    id         SERIAL PRIMARY KEY,
    mentor_id  INTEGER REFERENCES users(id) ON DELETE SET NULL,
    area_name  VARCHAR(100) NOT NULL,
    topic_name VARCHAR(100) NOT NULL,
    title      VARCHAR(255) NOT NULL,
    difficulty VARCHAR(10)  NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    platform   VARCHAR(50)  NOT NULL DEFAULT 'Practice',
    link       TEXT         NOT NULL DEFAULT '',
    status     VARCHAR(10)  NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending', 'approved', 'rejected'))
);

-- ---------------------------------------------------------------------
-- 5. PLATFORM
-- ---------------------------------------------------------------------
CREATE TABLE announcements (
    id         SERIAL PRIMARY KEY,
    title      VARCHAR(200) NOT NULL,
    body       TEXT NOT NULL,
    audience   VARCHAR(10) NOT NULL DEFAULT 'all' CHECK (audience IN ('all', 'student', 'mentor')),
    created_on DATE NOT NULL DEFAULT CURRENT_DATE
);

-- ---------------------------------------------------------------------
-- 6. INDEXES (make the common lookups fast)
-- ---------------------------------------------------------------------
CREATE INDEX idx_users_role        ON users(role);
CREATE INDEX idx_users_mentor      ON users(mentor_id);
CREATE INDEX idx_questions_topic   ON questions(topic_id);
CREATE INDEX idx_progress_user     ON student_progress(user_id);
CREATE INDEX idx_deadlines_user    ON topic_deadlines(user_id);
CREATE INDEX idx_feedback_student  ON feedback(student_id);
CREATE INDEX idx_tasks_student     ON custom_tasks(student_id);
CREATE INDEX idx_sessions_student  ON sessions(student_id);
