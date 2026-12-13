# Student Placement Preparation Portal

A full-stack web application that helps college students prepare for campus placements.
A student chooses a target company and gets a **roadmap built from that company's requirements**
(topics, number of questions, resources, deadlines). A mentor tracks the students and gives advice.
An admin manages users, companies and the question bank.

**Team:** Anuj Mishra (FC-2415000292), Dushyant Bhardwaj (FC-2415000572), Anusha Sharma (FC-2415000302)

## Features

| Role | What they can do |
|---|---|
| **Student** | Register and log in, choose a target company, set a level per skill area (Beginner / Intermediate / Advanced), follow the roadmap, tick solved questions, write topic notes, see deadlines and mentor tasks, read mentor feedback, share resume and project links |
| **Mentor** | See assigned students with progress and an at-risk status, open a student, give feedback, assign custom tasks, schedule 1-on-1 sessions, extend deadlines, suggest questions for the bank |
| **Admin** | Dashboard with platform stats, approve / block / delete users, add mentors, assign mentors (auto-assign), add or edit companies and their requirements, manage the question bank and resources, approve mentor suggestions, publish announcements |

**Key idea:** a company's requirements are stored as **data** (rows in `company_requirements`), not code.
An admin can add a new company with its own topics and question counts, and students get a roadmap for it immediately.

## Technology

| Layer | Technology |
|---|---|
| Login, Register, Dashboard | HTML, CSS, JavaScript |
| Other pages (12) | React 18, React Router, Vite |
| Backend | Node.js, Express 4 |
| Database | PostgreSQL (17 tables) |
| Security | bcrypt password hashing, JWT tokens, role-based middleware |

## Folder structure

```
Placement-Prep/
├── Frontend-html/     login.html, register.html, dashboard.html
├── Frontend-css/      login.css, dashboard.css, dashboard-extra.css, pages.css
├── JavaScript/        api.js, login.js, register.js, dashboard.js
├── react-app/         React pages (student, mentor, admin)
│   └── src/pages/     student/ mentor/ admin/
├── backend/           Express API
│   └── src/           config, middleware, routes, controllers, services, utils
├── database/          schema.sql, seed.sql, check.sql, DATABASE.md
└── README.md
```

The backend serves everything on **one address** (`http://localhost:5000`): the HTML pages,
the React pages (under `/app`) and the API (under `/api`). Because it is one origin,
the login token saved by the HTML login page is also used by the React pages.

## Get the code
```
git clone https://github.com/AnujMishra9/student-placement-portal.git
cd student-placement-portal
```

## How to run (Windows)

You need **Node.js 18+** and **PostgreSQL**.

### 1. Database
Open **SQL Shell (psql)** and run (change the folder path to yours, use `/` slashes):
```sql
CREATE DATABASE placement_portal;
\c placement_portal
\i 'D:/STUDY/Placement-Prep/database/schema.sql'
\i 'D:/STUDY/Placement-Prep/database/seed.sql'
```

### 2. Backend
```
cd backend
npm install
```
Copy `.env.example` to a new file named `.env` and set your values:
```
PORT=5000
DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/placement_portal
JWT_SECRET=any-long-random-text
```
(If the password has special characters like `@`, write them URL-encoded, for example `@` as `%40`.)

### 3. React pages
```
cd react-app
npm install
npm run build
```

### 4. Start
```
cd backend
npm start
```
Open **http://localhost:5000/** (open it from here, not with Live Server).

Check that the API works: http://localhost:5000/api/health

## Demo accounts

Password for **every** account: `demo1234`

| Role | Email |
|---|---|
| Admin | admin@demo.com |
| Mentor | neha@demo.com, rohit@demo.com (pooja@demo.com is waiting for approval) |
| Student | kabir@demo.com (at risk), aarav@demo.com, isha@demo.com, meera@demo.com, rahul@demo.com, sana@demo.com |

Pick the matching role on the login page.

## How the roadmap is built

1. The student's company has rows in `company_requirements` (topic + required question count).
2. For each topic the first N questions of the bank are taken.
3. The student's **level** decides what is skipped: Beginner keeps all, Intermediate skips half of the Easy
   questions, Advanced skips all Easy questions.
4. Topic deadlines are spread evenly between the start date and the target date.
5. Status is calculated from progress: **At risk** (2+ overdue items or 7+ days inactive),
   **Needs a push** (1 overdue or 4+ days inactive), otherwise **On track**.

## API overview

| Area | Base path | Examples |
|---|---|---|
| Auth | `/api/auth` | `POST /register`, `POST /login`, `GET /me` |
| Student | `/api/student` | `/companies`, `POST /onboard`, `/roadmap`, `/practice/:topicId`, `POST /progress/:questionId/toggle`, `/deadlines`, `/mentor`, `/dashboard` |
| Mentor | `/api/mentor` | `/students`, `/students/:id`, `POST /students/:id/feedback`, `.../tasks`, `.../sessions`, `.../deadlines/:topicId/extend`, `POST /suggestions` |
| Admin | `/api/admin` | `/stats`, `/users`, `/companies`, `/questions`, `/suggestions`, `/resources`, `/announcements` |
| Common | `/api` | `GET /announcements`, `GET /health` |

All routes except login, register and health need a token (`Authorization: Bearer <token>`),
and each group allows only its own role.

## Security notes

- Passwords are stored only as **bcrypt hashes**.
- Login uses a signed **JWT** (valid for 7 days); on every protected request the user is checked again in the database,
  so a blocked or deleted user is stopped immediately.
- Students can register themselves; **mentors cannot** (an admin creates or approves them).
- A mentor can open only his own students.
- The `.env` file is never uploaded to GitHub (`.gitignore`).

## Known limitations / future work

- The "forgot password" link is not connected yet.
- Sample data uses fixed dates, so old demo students look overdue; new users start with fresh dates.
- No automated tests yet (testing was done manually page by page).
- Not deployed online yet; mock tests, notifications and charts are ideas for the next version.
