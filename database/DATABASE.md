# Database (PostgreSQL)

Files in this folder:

| File | What it does |
|---|---|
| `schema.sql` | Creates all 17 tables. Run it first. It deletes old tables, so only run it on a new or test database. |
| `seed.sql` | Fills the tables with sample data (4 companies, 127 questions, demo users, progress, deadlines). |
| `check.sql` | Example SELECT queries to see how the tables connect. |

## Demo accounts (created by seed.sql)

Password for **every** account: `demo1234`

| Role | Email |
|---|---|
| Admin | admin@demo.com |
| Mentor | neha@demo.com, rohit@demo.com |
| Mentor (waiting for approval) | pooja@demo.com |
| Student | kabir@demo.com (at risk), aarav@demo.com, isha@demo.com, meera@demo.com, rahul@demo.com, sana@demo.com |

## How to run (Windows)

1. Install PostgreSQL from postgresql.org. Remember the password you set for the `postgres` user.
2. Open **SQL Shell (psql)** from the Start menu. Press Enter for server, database, port and user, then type your password.
3. Run these lines one by one. Change the folder path to where your `database` folder is, and use `/` slashes:

```sql
CREATE DATABASE placement_portal;
\c placement_portal
\i 'D:/STUDY/Placement-Prep/database/schema.sql'
\i 'D:/STUDY/Placement-Prep/database/seed.sql'
```

4. Check that data loaded:

```sql
SELECT role, COUNT(*) FROM users GROUP BY role;
```

You should see 1 admin, 3 mentors and 6 students.

(If you prefer pgAdmin: create a database named `placement_portal`, open Query Tool, open `schema.sql`, run it, then do the same for `seed.sql`.)

To start again from scratch, run `schema.sql` and then `seed.sql` again.

## How the tables connect

```
users (student / mentor / admin)
  ├─ users.mentor_id ──────────────► users            one mentor has many students
  ├─ student_profiles (1 per student) ──► companies   the target company
  ├─ student_levels ───────────────► skill_areas      level per area
  ├─ student_progress ─────────────► questions        many-to-many: which questions are solved
  ├─ topic_deadlines, topic_notes ─► topics
  ├─ custom_tasks, feedback, sessions                 mentor <-> student interaction

companies ──< company_requirements >── topics         many-to-many with "required_count"
skill_areas ──< topics ──< questions
                      └──< resources
question_suggestions (mentor suggests, admin approves)
announcements
```

The key idea: a company's requirements are **rows in `company_requirements`**, not code.
Adding a new company with its own topics and question counts only needs new rows.
