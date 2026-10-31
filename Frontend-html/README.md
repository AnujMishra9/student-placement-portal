# Student Placement Preparation Portal

A web portal that helps students prepare for campus placements. A student selects the company they are targeting, and the portal gives a structured roadmap of what to learn for that company, with topic-wise questions, resources, deadlines and mentor guidance.

> **Status:** Phase 1 (frontend pages) is complete. The backend and database are planned for upcoming Phases.

## Features

### Completed in Phase 1
- Login page with role selection (Student, Mentor, Admin) and form validation
- Student registration page with password confirmation
- Student dashboard showing target company, overall progress, skill-wise progress, upcoming deadlines and mentor feedback
- Responsive layouts built with CSS Grid and Flexbox

### Planned
- Dashboard login check and logout
- Topic page with questions and progress tracking
- Company-wise roadmap generated from stored requirements
- Mentor dashboard (student progress, feedback, custom tasks)
- Admin panel (users, companies, question bank, analytics)
- Backend with Node.js and Express, PostgreSQL database, JWT authentication
- Frontend rebuilt in React

## Tech Stack

| Layer | Technology | Status |
|---|---|---|
| Frontend | HTML, CSS, JavaScript | Phase 1 (done) |
| Frontend | React | Planned |
| Backend | Node.js, Express | Planned |
| Database | PostgreSQL | Planned |
| Authentication | JWT, bcrypt | Planned |

## Project Structure

```
placement-prep/
├── Frontend-html/    # login.html, register.html, dashboard.html
├── Frontend-css/     # login.css, dashboard.css
├── JavaScript/       # login.js, register.js
└── README.md
```

## How to Run

1. Clone the repository:
   ```
   git clone https://github.com/AnujMishra9/student-placement-portal.git
   ```
2. Open the folder in VS Code.
3. Install the **Live Server** extension.
4. Right-click `Frontend-html/login.html` and choose **Open with Live Server**.

## Note on Login

The current login and registration use browser `localStorage` only. They do not check passwords against a database and are not secure. They will be replaced by JWT-based authentication when the backend is built in upcoming Phase.

## Team

| Name | Roll No. |
|---|---|
| Anuj Mishra | FC-2415000292 |
| Dushyant Bhardwaj | FC-2415000572 |
| Anusha Sharma | FC-2415000302 |

**Mentor:** Shubham Anand, Assistant Professor, Department of CSE