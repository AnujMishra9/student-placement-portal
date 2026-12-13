// Student daily work: practice, solved tick, notes, deadlines, tasks, mentor page, dashboard.
const pool = require("../config/db");
const { todayISO, addDays, diffDays } = require("../utils/dates");
const { buildRoadmap } = require("./roadmapService");

function httpError(status, message) {
    const err = new Error(message);
    err.status = status;
    return err;
}
function pct(a, b) { return b ? Math.round((a * 100) / b) : 0; }

// ---------- helpers ----------
function findTopic(roadmap, topicId) {
    for (const a of roadmap.areas) for (const t of a.topics) if (t.topicId === topicId) return t;
    return null;
}

// Activity (streak, last active, this week) is calculated from student_progress.solved_at
async function activityOf(userId) {
    const r = await pool.query(
        "SELECT solved_at, COUNT(*) AS n FROM student_progress WHERE user_id = $1 GROUP BY solved_at", [userId]);
    const days = {};
    r.rows.forEach((row) => { days[row.solved_at] = row.n; });
    const today = todayISO();

    let streak = 0, d = today;
    if (!days[d]) d = addDays(d, -1);
    while (days[d]) { streak++; d = addDays(d, -1); }

    const sorted = Object.keys(days).sort();
    const lastActiveDays = sorted.length ? diffDays(today, sorted[sorted.length - 1]) : null;

    let thisWeek = 0;
    for (let i = 0; i < 7; i++) thisWeek += days[addDays(today, -i)] || 0;
    return { streak, lastActiveDays, thisWeek };
}

function statusOfItem(done, left) {
    return done ? "done" : left < 0 ? "overdue" : left <= 3 ? "soon" : "upcoming";
}

async function deadlineRows(userId, roadmap) {
    const r = await pool.query(
        `SELECT d.topic_id, d.due_date FROM topic_deadlines d WHERE d.user_id = $1 ORDER BY d.due_date`, [userId]);
    const today = todayISO();
    const rows = [];
    r.rows.forEach((d) => {
        const t = findTopic(roadmap, d.topic_id);
        if (!t) return;
        const done = t.total === 0 || t.solved >= t.total;
        const left = diffDays(d.due_date, today);
        rows.push({ topicId: t.topicId, topic: t.name, area: t.area, due: d.due_date,
                    solved: t.solved, total: t.total, done, left, status: statusOfItem(done, left) });
    });
    return rows;
}

async function taskRows(userId) {
    const r = await pool.query(
        `SELECT id, title, note, due_date, done FROM custom_tasks WHERE student_id = $1 ORDER BY due_date`, [userId]);
    const today = todayISO();
    return r.rows.map((t) => {
        const left = diffDays(t.due_date, today);
        return { id: t.id, title: t.title, note: t.note, due: t.due_date, done: t.done, left, status: statusOfItem(t.done, left) };
    });
}

// ---------- practice page ----------
async function getPractice(userId, topicId) {
    const roadmap = await buildRoadmap(userId);
    if (!roadmap) throw httpError(400, "Please choose a company first.");
    const topic = findTopic(roadmap, topicId);
    if (!topic) throw httpError(404, "This topic is not in your roadmap.");

    const res = await pool.query("SELECT id, title, type, link FROM resources WHERE topic_id = $1 ORDER BY id", [topicId]);
    const note = await pool.query("SELECT note FROM topic_notes WHERE user_id = $1 AND topic_id = $2", [userId, topicId]);
    const dl = await pool.query("SELECT due_date FROM topic_deadlines WHERE user_id = $1 AND topic_id = $2", [userId, topicId]);
    const level = roadmap.areas.find((a) => a.area === topic.area).level;

    return {
        topic: { topicId: topic.topicId, name: topic.name, area: topic.area, level, solved: topic.solved, total: topic.total },
        questions: topic.questions,
        resources: res.rows,
        note: note.rows.length ? note.rows[0].note : "",
        due: dl.rows.length ? dl.rows[0].due_date : null
    };
}

// Tick / untick one question. Only questions from the student's own roadmap are allowed.
async function toggleSolved(userId, questionId) {
    const roadmap = await buildRoadmap(userId);
    if (!roadmap) throw httpError(400, "Please choose a company first.");
    let topic = null;
    for (const a of roadmap.areas) for (const t of a.topics) if (t.questions.some((q) => q.id === questionId)) topic = t;
    if (!topic) throw httpError(404, "This question is not in your roadmap.");

    const existing = await pool.query(
        "DELETE FROM student_progress WHERE user_id = $1 AND question_id = $2 RETURNING 1", [userId, questionId]);
    let solved;
    if (existing.rowCount > 0) {
        solved = false;
    } else {
        await pool.query("INSERT INTO student_progress (user_id, question_id, solved_at) VALUES ($1, $2, $3)",
            [userId, questionId, todayISO()]);
        solved = true;
    }
    const was = topic.questions.find((q) => q.id === questionId).solved;
    const topicSolved = topic.solved + (solved ? 1 : 0) - (was ? 1 : 0);
    return { questionId, solved, topicSolved, topicTotal: topic.total };
}

async function saveNote(userId, topicId, note) {
    const t = await pool.query("SELECT 1 FROM topics WHERE id = $1", [topicId]);
    if (!t.rows.length) throw httpError(404, "Topic not found.");
    await pool.query(
        `INSERT INTO topic_notes (user_id, topic_id, note) VALUES ($1, $2, $3)
         ON CONFLICT (user_id, topic_id) DO UPDATE SET note = EXCLUDED.note`,
        [userId, topicId, String(note || "").slice(0, 5000)]);
    return { saved: true };
}

// ---------- deadlines page ----------
async function getDeadlines(userId) {
    const roadmap = await buildRoadmap(userId);
    if (!roadmap) return { onboarded: false, topics: [], tasks: [] };
    return { onboarded: true, targetDate: roadmap.targetDate, topics: await deadlineRows(userId, roadmap), tasks: await taskRows(userId) };
}

async function toggleTask(userId, taskId) {
    const r = await pool.query(
        "UPDATE custom_tasks SET done = NOT done WHERE id = $1 AND student_id = $2 RETURNING id, done", [taskId, userId]);
    if (!r.rows.length) throw httpError(404, "Task not found.");
    return r.rows[0];
}

// ---------- mentor page ----------
async function getMentorPage(userId, mentorId) {
    let mentor = null;
    if (mentorId) {
        const m = await pool.query("SELECT id, name, email FROM users WHERE id = $1", [mentorId]);
        mentor = m.rows[0] || null;
    }
    const fb = await pool.query(
        `SELECT f.id, f.type, f.rating, f.message, f.created_on, u.name AS mentor_name
         FROM feedback f LEFT JOIN users u ON u.id = f.mentor_id
         WHERE f.student_id = $1 ORDER BY f.created_on DESC, f.id DESC`, [userId]);
    const se = await pool.query(
        `SELECT id, session_date, session_time, note FROM sessions
         WHERE student_id = $1 AND session_date >= $2 ORDER BY session_date, session_time`, [userId, todayISO()]);
    const pf = await pool.query("SELECT resume_link, project_link FROM student_profiles WHERE user_id = $1", [userId]);
    return {
        mentor,
        feedback: fb.rows.map((f) => ({ id: f.id, type: f.type, rating: f.rating, message: f.message,
                                         date: f.created_on, mentorName: f.mentor_name || "Mentor" })),
        sessions: se.rows.map((s) => ({ id: s.id, date: s.session_date, time: s.session_time, note: s.note })),
        tasks: await taskRows(userId),
        links: pf.rows.length ? { resume: pf.rows[0].resume_link, project: pf.rows[0].project_link } : { resume: "", project: "" }
    };
}

async function saveLinks(userId, resume, project) {
    const r = await pool.query(
        "UPDATE student_profiles SET resume_link = $2, project_link = $3 WHERE user_id = $1 RETURNING user_id",
        [userId, String(resume || "").trim().slice(0, 500), String(project || "").trim().slice(0, 500)]);
    if (!r.rows.length) throw httpError(400, "Please choose a company first.");
    return { saved: true };
}

// ---------- dashboard ----------
async function getDashboard(user) {
    const roadmap = await buildRoadmap(user.id);
    if (!roadmap) return { onboarded: false, name: user.name };

    const act = await activityOf(user.id);
    const deadlines = await deadlineRows(user.id, roadmap);
    const tasks = await taskRows(user.id);
    const today = todayISO();

    const overdue = deadlines.filter((d) => d.status === "overdue").length + tasks.filter((t) => t.status === "overdue").length;
    const inactive = act.lastActiveDays === null ? diffDays(today, roadmap.startDate) : act.lastActiveDays;
    let status = { label: "On track", tone: "green" };
    if (overdue >= 2 || inactive >= 7) status = { label: "At risk", tone: "red" };
    else if (overdue >= 1 || inactive >= 4) status = { label: "Needs a push", tone: "amber" };

    const weeks = Math.max(1, Math.ceil(diffDays(roadmap.targetDate, roadmap.startDate) / 7));
    let nextTopic = null;
    for (const a of roadmap.areas) { for (const t of a.topics) if (!nextTopic && t.solved < t.total) nextTopic = { topicId: t.topicId, name: t.name, area: t.area, solved: t.solved, total: t.total }; }

    const fb = await pool.query(
        `SELECT f.id, f.type, f.rating, f.message, f.created_on, u.name AS mentor_name
         FROM feedback f LEFT JOIN users u ON u.id = f.mentor_id
         WHERE f.student_id = $1 ORDER BY f.created_on DESC, f.id DESC LIMIT 3`, [user.id]);

    return {
        onboarded: true,
        name: user.name,
        company: roadmap.company,
        startDate: roadmap.startDate, targetDate: roadmap.targetDate,
        daysLeft: diffDays(roadmap.targetDate, today),
        overall: roadmap.overall,
        streak: act.streak,
        solvedThisWeek: act.thisWeek,
        weeklyTarget: Math.max(3, Math.ceil(roadmap.overall.total / weeks)),
        status,
        nextTopic,
        areas: roadmap.areas.map((a) => ({ area: a.area, level: a.level, solved: a.solved, total: a.total, pct: pct(a.solved, a.total) })),
        upcomingDeadlines: deadlines.filter((d) => !d.done).slice(0, 4),
        feedback: fb.rows.map((f) => ({ id: f.id, type: f.type, rating: f.rating, message: f.message,
                                         date: f.created_on, mentorName: f.mentor_name || "Mentor" }))
    };
}

// ---------- summary (used by mentor and admin) ----------
// Progress + status of one student, calculated the same way as the student's own dashboard.
async function computeSummary(userId) {
    const roadmap = await buildRoadmap(userId);
    if (!roadmap) {
        return { onboarded: false, company: null, overall: { solved: 0, total: 0, pct: 0 }, overdue: 0, inactive: null,
                 status: { label: "Not started", tone: "grey" }, roadmap: null, deadlines: [], tasks: [] };
    }
    const act = await activityOf(userId);
    const deadlines = await deadlineRows(userId, roadmap);
    const tasks = await taskRows(userId);
    const overdue = deadlines.filter((d) => d.status === "overdue").length + tasks.filter((t) => t.status === "overdue").length;
    const inactive = act.lastActiveDays === null ? diffDays(todayISO(), roadmap.startDate) : act.lastActiveDays;
    let status = { label: "On track", tone: "green" };
    if (overdue >= 2 || inactive >= 7) status = { label: "At risk", tone: "red" };
    else if (overdue >= 1 || inactive >= 4) status = { label: "Needs a push", tone: "amber" };
    return { onboarded: true, company: roadmap.company, overall: roadmap.overall, overdue, inactive,
             lastActiveDays: act.lastActiveDays, status, roadmap, deadlines, tasks };
}

module.exports = { getPractice, toggleSolved, saveNote, getDeadlines, toggleTask, getMentorPage, saveLinks, getDashboard, computeSummary };
