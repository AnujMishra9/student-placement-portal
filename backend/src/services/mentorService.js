// Mentor features: my students, one student's detail, feedback, tasks, sessions, deadline extension, suggestions.
const pool = require("../config/db");
const { todayISO, addDays, isValidISO } = require("../utils/dates");
const { computeSummary } = require("./studentWorkService");

function httpError(status, message) {
    const err = new Error(message);
    err.status = status;
    return err;
}

// A mentor may only open his OWN students.
async function ownStudent(mentorId, studentId) {
    const r = await pool.query(
        "SELECT id, name, email FROM users WHERE id = $1 AND role = 'student' AND mentor_id = $2", [studentId, mentorId]);
    if (!r.rows.length) throw httpError(404, "Student not found in your list.");
    return r.rows[0];
}

// ---------- dashboard: my students ----------
async function listStudents(mentorId) {
    const st = await pool.query(
        "SELECT id, name, email FROM users WHERE role = 'student' AND mentor_id = $1 ORDER BY name", [mentorId]);
    const students = [];
    for (const s of st.rows) {
        const sum = await computeSummary(s.id);
        students.push({
            id: s.id, name: s.name, email: s.email,
            company: sum.company ? sum.company.name : null,
            pct: sum.overall.pct, solved: sum.overall.solved, total: sum.overall.total,
            inactive: sum.inactive, overdue: sum.overdue, status: sum.status
        });
    }
    const sess = await pool.query(
        `SELECT se.id, se.session_date, se.session_time, se.note, u.name AS student_name
         FROM sessions se JOIN users u ON u.id = se.student_id
         WHERE se.mentor_id = $1 AND se.session_date >= $2
         ORDER BY se.session_date, se.session_time`, [mentorId, todayISO()]);
    const atRisk = students.filter((s) => s.status.tone === "red").length;
    const avg = students.length ? Math.round(students.reduce((a, s) => a + s.pct, 0) / students.length) : 0;
    return {
        stats: { students: students.length, atRisk, averageProgress: avg },
        students,
        sessions: sess.rows.map((x) => ({ id: x.id, date: x.session_date, time: x.session_time, note: x.note, studentName: x.student_name }))
    };
}

// ---------- one student ----------
async function getStudent(mentorId, studentId) {
    const student = await ownStudent(mentorId, studentId);
    const sum = await computeSummary(studentId);

    const fb = await pool.query(
        `SELECT id, type, rating, message, created_on FROM feedback
         WHERE student_id = $1 ORDER BY created_on DESC, id DESC`, [studentId]);
    const se = await pool.query(
        `SELECT id, session_date, session_time, note FROM sessions
         WHERE student_id = $1 ORDER BY session_date DESC, session_time DESC`, [studentId]);
    const pf = await pool.query("SELECT resume_link, project_link, start_date, target_date FROM student_profiles WHERE user_id = $1", [studentId]);

    let areas = [];
    if (sum.roadmap) {
        areas = sum.roadmap.areas.map((a) => ({
            area: a.area, level: a.level, solved: a.solved, total: a.total,
            topics: a.topics.map((t) => ({ topicId: t.topicId, name: t.name, solved: t.solved, total: t.total }))
        }));
    }
    return {
        student,
        company: sum.company, overall: sum.overall, status: sum.status, overdue: sum.overdue, inactive: sum.inactive,
        startDate: pf.rows.length ? pf.rows[0].start_date : null,
        targetDate: pf.rows.length ? pf.rows[0].target_date : null,
        links: pf.rows.length ? { resume: pf.rows[0].resume_link, project: pf.rows[0].project_link } : { resume: "", project: "" },
        areas,
        deadlines: sum.deadlines,
        tasks: sum.tasks,
        feedback: fb.rows.map((f) => ({ id: f.id, type: f.type, rating: f.rating, message: f.message, date: f.created_on })),
        sessions: se.rows.map((x) => ({ id: x.id, date: x.session_date, time: x.session_time, note: x.note }))
    };
}

// ---------- actions ----------
const FEEDBACK_TYPES = ["Advice", "Resume review", "Project review"];

async function addFeedback(mentorId, studentId, body) {
    await ownStudent(mentorId, studentId);
    const type = FEEDBACK_TYPES.includes(body.type) ? body.type : "Advice";
    const rating = Math.min(5, Math.max(0, parseInt(body.rating, 10) || 0));
    const message = String(body.message || "").trim();
    if (!message) throw httpError(400, "Please write the feedback.");
    const r = await pool.query(
        `INSERT INTO feedback (student_id, mentor_id, type, rating, message, created_on)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [studentId, mentorId, type, rating, message.slice(0, 2000), todayISO()]);
    return { id: r.rows[0].id };
}

async function addTask(mentorId, studentId, body) {
    await ownStudent(mentorId, studentId);
    const title = String(body.title || "").trim();
    if (!title) throw httpError(400, "Please enter the task title.");
    const due = body.due || addDays(todayISO(), 7);
    if (!isValidISO(due)) throw httpError(400, "Due date is not valid.");
    const r = await pool.query(
        `INSERT INTO custom_tasks (student_id, mentor_id, title, note, due_date)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [studentId, mentorId, title.slice(0, 255), String(body.note || "").trim().slice(0, 1000), due]);
    return { id: r.rows[0].id };
}

async function addSession(mentorId, studentId, body) {
    await ownStudent(mentorId, studentId);
    if (!isValidISO(body.date)) throw httpError(400, "Please choose a valid date.");
    if (body.date < todayISO()) throw httpError(400, "The session date cannot be in the past.");
    if (!/^\d{2}:\d{2}$/.test(body.time || "")) throw httpError(400, "Please choose a valid time.");
    const r = await pool.query(
        `INSERT INTO sessions (student_id, mentor_id, session_date, session_time, note)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [studentId, mentorId, body.date, body.time, String(body.note || "").trim().slice(0, 500)]);
    return { id: r.rows[0].id };
}

// Give a student more time on one topic. If the deadline already passed, count from today.
async function extendDeadline(mentorId, studentId, topicId, days) {
    await ownStudent(mentorId, studentId);
    days = parseInt(days, 10);
    if (!(days >= 1 && days <= 30)) throw httpError(400, "Days must be between 1 and 30.");
    const cur = await pool.query("SELECT due_date FROM topic_deadlines WHERE user_id = $1 AND topic_id = $2", [studentId, topicId]);
    if (!cur.rows.length) throw httpError(404, "Deadline not found.");
    const today = todayISO();
    const base = cur.rows[0].due_date < today ? today : cur.rows[0].due_date;
    const newDue = addDays(base, days);
    await pool.query("UPDATE topic_deadlines SET due_date = $3 WHERE user_id = $1 AND topic_id = $2", [studentId, topicId, newDue]);
    return { topicId, due: newDue };
}

// Mentor suggests a question; the admin approves it later.
async function suggestQuestion(mentorId, body) {
    const area = String(body.area || "").trim();
    const topic = String(body.topic || "").trim();
    const title = String(body.title || "").trim();
    const difficulty = ["Easy", "Medium", "Hard"].includes(body.difficulty) ? body.difficulty : null;
    if (!area || !topic || !title) throw httpError(400, "Area, topic and question title are required.");
    if (!difficulty) throw httpError(400, "Please choose the difficulty.");
    const r = await pool.query(
        `INSERT INTO question_suggestions (mentor_id, area_name, topic_name, title, difficulty, platform, link)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [mentorId, area.slice(0, 100), topic.slice(0, 100), title.slice(0, 255), difficulty,
         String(body.platform || "Practice").trim().slice(0, 50) || "Practice", String(body.link || "").trim().slice(0, 500)]);
    return { id: r.rows[0].id };
}

module.exports = { listStudents, getStudent, addFeedback, addTask, addSession, extendDeadline, suggestQuestion };
