// Admin features: stats, users, companies, question bank, suggestions, resources, announcements.
const bcrypt = require("bcryptjs");
const pool = require("../config/db");
const { todayISO } = require("../utils/dates");
const { computeSummary } = require("./studentWorkService");
const { listCompanies } = require("./studentService");

function httpError(status, message) {
    const err = new Error(message);
    err.status = status;
    return err;
}
const DIFFS = ["Easy", "Medium", "Hard"];
const text = (v, max) => String(v == null ? "" : v).trim().slice(0, max);

// Run several queries as ONE unit: either all succeed or nothing is saved.
async function inTransaction(fn) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const result = await fn(client);
        await client.query("COMMIT");
        return result;
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
}

// Find (or create) a skill area and a topic by their names. Returns the topic id.
async function upsertTopic(db, areaName, topicName) {
    areaName = text(areaName, 100);
    topicName = text(topicName, 100);
    if (!areaName || !topicName) throw httpError(400, "Area and topic names are required.");
    const a = await db.query(
        `INSERT INTO skill_areas (name) VALUES ($1)
         ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id`, [areaName]);
    const t = await db.query("SELECT id FROM topics WHERE name = $1", [topicName]);
    if (t.rows.length) return t.rows[0].id;
    const ins = await db.query("INSERT INTO topics (area_id, name) VALUES ($1, $2) RETURNING id", [a.rows[0].id, topicName]);
    return ins.rows[0].id;
}

// =====================================================================
//  STATS
// =====================================================================
async function getStats() {
    const counts = await pool.query(
        `SELECT
            (SELECT COUNT(*) FROM users WHERE role = 'student') AS students,
            (SELECT COUNT(*) FROM users WHERE role = 'mentor' AND status = 'active') AS mentors,
            (SELECT COUNT(*) FROM users WHERE role = 'mentor' AND status = 'pending') AS pending_mentors,
            (SELECT COUNT(*) FROM users WHERE role = 'student' AND mentor_id IS NULL) AS unassigned_students,
            (SELECT COUNT(*) FROM companies) AS companies,
            (SELECT COUNT(*) FROM questions) AS questions,
            (SELECT COUNT(*) FROM resources) AS resources,
            (SELECT COUNT(*) FROM question_suggestions WHERE status = 'pending') AS pending_suggestions`);
    const c = counts.rows[0];

    const stu = await pool.query("SELECT id FROM users WHERE role = 'student'");
    let atRisk = 0, sumPct = 0, started = 0;
    for (const s of stu.rows) {
        const sum = await computeSummary(s.id);
        if (sum.onboarded) { started++; sumPct += sum.overall.pct; }
        if (sum.status.tone === "red") atRisk++;
    }
    const byCompany = await pool.query(
        `SELECT c.name AS company, COUNT(*) AS students
         FROM student_profiles sp JOIN companies c ON c.id = sp.company_id
         GROUP BY c.name ORDER BY students DESC, c.name`);
    return {
        students: c.students, mentors: c.mentors, pendingMentors: c.pending_mentors,
        unassignedStudents: c.unassigned_students, companies: c.companies, questions: c.questions,
        resources: c.resources, pendingSuggestions: c.pending_suggestions,
        atRisk, averageProgress: started ? Math.round(sumPct / started) : 0,
        studentsByCompany: byCompany.rows
    };
}

// =====================================================================
//  USERS
// =====================================================================
async function listUsers(role, q) {
    role = ["student", "mentor", "admin"].includes(role) ? role : "";
    q = text(q, 100);
    const r = await pool.query(
        `SELECT u.id, u.name, u.email, u.role, u.status, u.created_at, u.mentor_id, m.name AS mentor_name,
                (SELECT COUNT(*) FROM users s WHERE s.mentor_id = u.id AND s.role = 'student') AS student_count
         FROM users u LEFT JOIN users m ON m.id = u.mentor_id
         WHERE ($1::text = '' OR u.role = $1::text)
           AND ($2::text = '' OR u.name ILIKE $3 OR u.email ILIKE $3)
         ORDER BY u.role, u.name`, [role, q, "%" + q + "%"]);
    return { users: r.rows.map((u) => ({
        id: u.id, name: u.name, email: u.email, role: u.role, status: u.status, createdAt: u.created_at,
        mentorId: u.mentor_id, mentorName: u.mentor_name, studentCount: u.role === "mentor" ? u.student_count : null
    })) };
}

// Admin creates a mentor (or another admin). Students register themselves.
async function addUser(body) {
    const name = text(body.name, 100);
    const email = text(body.email, 150).toLowerCase();
    const role = body.role === "admin" ? "admin" : "mentor";
    const password = String(body.password || "");
    if (!name) throw httpError(400, "Please enter the name.");
    if (!/^\S+@\S+\.\S+$/.test(email)) throw httpError(400, "Please enter a valid email.");
    if (password.length < 6) throw httpError(400, "Password must be at least 6 characters.");
    const exists = await pool.query("SELECT 1 FROM users WHERE email = $1", [email]);
    if (exists.rowCount > 0) throw httpError(409, "This email is already registered.");
    const hash = await bcrypt.hash(password, 10);
    const r = await pool.query(
        "INSERT INTO users (name, email, password_hash, role, status) VALUES ($1, $2, $3, $4, 'active') RETURNING id",
        [name, email, hash, role]);
    return { id: r.rows[0].id };
}

async function getUser(id) {
    const r = await pool.query("SELECT id, role, status FROM users WHERE id = $1", [id]);
    if (!r.rows.length) throw httpError(404, "User not found.");
    return r.rows[0];
}

// active = approve / unblock, blocked = block
async function setStatus(adminId, id, status) {
    if (!["active", "blocked"].includes(status)) throw httpError(400, "Status must be active or blocked.");
    if (id === adminId) throw httpError(400, "You cannot change your own status.");
    await getUser(id);
    await pool.query("UPDATE users SET status = $2 WHERE id = $1", [id, status]);
    return { id, status };
}

async function deleteUser(adminId, id) {
    if (id === adminId) throw httpError(400, "You cannot delete your own account.");
    const u = await getUser(id);
    if (u.role === "admin") {
        const others = await pool.query("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND id <> $1", [id]);
        if (others.rows[0].n === 0) throw httpError(400, "At least one admin must remain.");
    }
    await pool.query("DELETE FROM users WHERE id = $1", [id]); // the student's mentor link / mentor's students are cleared by the database
    return { deleted: true };
}

async function assignMentor(studentId, mentorId) {
    const u = await getUser(studentId);
    if (u.role !== "student") throw httpError(400, "Only students can be assigned to a mentor.");
    if (mentorId) {
        const m = await pool.query("SELECT 1 FROM users WHERE id = $1 AND role = 'mentor' AND status = 'active'", [mentorId]);
        if (!m.rows.length) throw httpError(400, "Choose an active mentor.");
    }
    await pool.query("UPDATE users SET mentor_id = $2 WHERE id = $1", [studentId, mentorId || null]);
    return { studentId, mentorId: mentorId || null };
}

// Give every student without a mentor to the mentor who has the fewest students.
async function autoAssign() {
    return inTransaction(async (db) => {
        const mentors = await db.query(
            `SELECT m.id, COUNT(s.id) AS n FROM users m
             LEFT JOIN users s ON s.mentor_id = m.id AND s.role = 'student'
             WHERE m.role = 'mentor' AND m.status = 'active' GROUP BY m.id ORDER BY m.id`);
        if (!mentors.rows.length) throw httpError(400, "There is no active mentor.");
        const load = mentors.rows.map((m) => ({ id: m.id, n: m.n }));
        const free = await db.query("SELECT id FROM users WHERE role = 'student' AND mentor_id IS NULL ORDER BY id");
        for (const s of free.rows) {
            load.sort((a, b) => a.n - b.n || a.id - b.id);
            await db.query("UPDATE users SET mentor_id = $2 WHERE id = $1", [s.id, load[0].id]);
            load[0].n++;
        }
        return { assigned: free.rows.length };
    });
}

// =====================================================================
//  COMPANIES (requirements are rows: area + topic + required count)
// =====================================================================
async function getCompanies() {
    const companies = await listCompanies();
    const n = await pool.query("SELECT company_id, COUNT(*) AS n FROM student_profiles WHERE company_id IS NOT NULL GROUP BY company_id");
    const map = {};
    n.rows.forEach((r) => { map[r.company_id] = r.n; });
    companies.forEach((c) => { c.studentCount = map[c.id] || 0; });
    return { companies };
}

// requirements: [{ area: "DSA", topic: "Arrays", required: 6 }, ...]
async function saveRequirements(db, companyId, requirements) {
    if (!Array.isArray(requirements) || !requirements.length) throw httpError(400, "Add at least one requirement.");
    await db.query("DELETE FROM company_requirements WHERE company_id = $1", [companyId]);
    const seen = new Set();
    let order = 0;
    for (const r of requirements) {
        const required = parseInt(r.required, 10);
        if (!(required >= 1 && required <= 100)) throw httpError(400, "Required count must be between 1 and 100.");
        const topicId = await upsertTopic(db, r.area, r.topic);
        if (seen.has(topicId)) continue; // same topic twice: keep the first
        seen.add(topicId);
        await db.query(
            "INSERT INTO company_requirements (company_id, topic_id, required_count, sort_order) VALUES ($1, $2, $3, $4)",
            [companyId, topicId, required, order++]);
    }
}

async function createCompany(body) {
    const name = text(body.name, 100);
    if (!name) throw httpError(400, "Please enter the company name.");
    return inTransaction(async (db) => {
        const dup = await db.query("SELECT 1 FROM companies WHERE LOWER(name) = LOWER($1)", [name]);
        if (dup.rowCount > 0) throw httpError(409, "A company with this name already exists.");
        const c = await db.query("INSERT INTO companies (name, note) VALUES ($1, $2) RETURNING id", [name, text(body.note, 500)]);
        await saveRequirements(db, c.rows[0].id, body.requirements);
        return { id: c.rows[0].id };
    });
}

async function updateCompany(id, body) {
    const name = text(body.name, 100);
    if (!name) throw httpError(400, "Please enter the company name.");
    return inTransaction(async (db) => {
        const ex = await db.query("SELECT 1 FROM companies WHERE id = $1", [id]);
        if (!ex.rows.length) throw httpError(404, "Company not found.");
        const dup = await db.query("SELECT 1 FROM companies WHERE LOWER(name) = LOWER($1) AND id <> $2", [name, id]);
        if (dup.rowCount > 0) throw httpError(409, "A company with this name already exists.");
        await db.query("UPDATE companies SET name = $2, note = $3 WHERE id = $1", [id, name, text(body.note, 500)]);
        await saveRequirements(db, id, body.requirements);
        return { id };
    });
}

async function deleteCompany(id) {
    const n = await pool.query("SELECT COUNT(*) AS n FROM student_profiles WHERE company_id = $1", [id]);
    if (n.rows[0].n > 0) throw httpError(409, n.rows[0].n + " student(s) target this company, so it cannot be deleted.");
    const r = await pool.query("DELETE FROM companies WHERE id = $1 RETURNING id", [id]);
    if (!r.rows.length) throw httpError(404, "Company not found.");
    return { deleted: true };
}

// =====================================================================
//  QUESTION BANK + TOPICS LIST
// =====================================================================
async function getTaxonomy() {
    const r = await pool.query(
        `SELECT a.id AS area_id, a.name AS area, t.id AS topic_id, t.name AS topic
         FROM skill_areas a LEFT JOIN topics t ON t.area_id = a.id ORDER BY a.name, t.name`);
    const areas = [];
    r.rows.forEach((row) => {
        let a = areas.find((x) => x.areaId === row.area_id);
        if (!a) { a = { areaId: row.area_id, area: row.area, topics: [] }; areas.push(a); }
        if (row.topic_id) a.topics.push({ topicId: row.topic_id, name: row.topic });
    });
    return { areas };
}

async function listQuestions(query) {
    const topicId = parseInt(query.topicId, 10) || 0;
    const q = text(query.q, 100);
    const r = await pool.query(
        `SELECT q.id, q.title, q.difficulty, q.platform, q.link, t.id AS topic_id, t.name AS topic, a.name AS area
         FROM questions q JOIN topics t ON t.id = q.topic_id JOIN skill_areas a ON a.id = t.area_id
         WHERE ($1::int = 0 OR q.topic_id = $1::int) AND ($2::text = '' OR q.title ILIKE $3)
         ORDER BY a.name, t.name, q.id LIMIT 500`, [topicId, q, "%" + q + "%"]);
    return { questions: r.rows.map((x) => ({ id: x.id, title: x.title, difficulty: x.difficulty, platform: x.platform,
                                              link: x.link, topicId: x.topic_id, topic: x.topic, area: x.area })) };
}

function checkQuestion(body) {
    const title = text(body.title, 255);
    if (!title) throw httpError(400, "Please enter the question title.");
    if (!DIFFS.includes(body.difficulty)) throw httpError(400, "Please choose the difficulty.");
    return { title, difficulty: body.difficulty, platform: text(body.platform, 50) || "Practice", link: text(body.link, 500) };
}

async function addQuestion(body) {
    const q = checkQuestion(body);
    return inTransaction(async (db) => {
        const topicId = await upsertTopic(db, body.area, body.topic);
        const r = await db.query(
            "INSERT INTO questions (topic_id, title, difficulty, platform, link) VALUES ($1, $2, $3, $4, $5) RETURNING id",
            [topicId, q.title, q.difficulty, q.platform, q.link]);
        return { id: r.rows[0].id };
    });
}

async function updateQuestion(id, body) {
    const q = checkQuestion(body);
    const r = await pool.query(
        "UPDATE questions SET title = $2, difficulty = $3, platform = $4, link = $5 WHERE id = $1 RETURNING id",
        [id, q.title, q.difficulty, q.platform, q.link]);
    if (!r.rows.length) throw httpError(404, "Question not found.");
    return { id };
}

async function deleteQuestion(id) {
    const r = await pool.query("DELETE FROM questions WHERE id = $1 RETURNING id", [id]);
    if (!r.rows.length) throw httpError(404, "Question not found.");
    return { deleted: true };
}

// =====================================================================
//  MENTOR SUGGESTIONS
// =====================================================================
async function listSuggestions(status) {
    status = ["pending", "approved", "rejected"].includes(status) ? status : "pending";
    const r = await pool.query(
        `SELECT s.id, s.area_name, s.topic_name, s.title, s.difficulty, s.platform, s.link, s.status, u.name AS mentor_name
         FROM question_suggestions s LEFT JOIN users u ON u.id = s.mentor_id
         WHERE s.status = $1 ORDER BY s.id DESC`, [status]);
    return { suggestions: r.rows.map((s) => ({ id: s.id, area: s.area_name, topic: s.topic_name, title: s.title,
        difficulty: s.difficulty, platform: s.platform, link: s.link, status: s.status, mentorName: s.mentor_name || "Mentor" })) };
}

// Approve = copy the suggestion into the real question bank.
async function approveSuggestion(id) {
    return inTransaction(async (db) => {
        const s = await db.query("SELECT * FROM question_suggestions WHERE id = $1 AND status = 'pending' FOR UPDATE", [id]);
        if (!s.rows.length) throw httpError(404, "Pending suggestion not found.");
        const x = s.rows[0];
        const topicId = await upsertTopic(db, x.area_name, x.topic_name);
        await db.query(
            "INSERT INTO questions (topic_id, title, difficulty, platform, link) VALUES ($1, $2, $3, $4, $5)",
            [topicId, x.title, x.difficulty, x.platform, x.link]);
        await db.query("UPDATE question_suggestions SET status = 'approved' WHERE id = $1", [id]);
        return { id, status: "approved" };
    });
}

async function rejectSuggestion(id) {
    const r = await pool.query(
        "UPDATE question_suggestions SET status = 'rejected' WHERE id = $1 AND status = 'pending' RETURNING id", [id]);
    if (!r.rows.length) throw httpError(404, "Pending suggestion not found.");
    return { id, status: "rejected" };
}

// =====================================================================
//  RESOURCES
// =====================================================================
async function listResources(topicId) {
    topicId = parseInt(topicId, 10) || 0;
    const r = await pool.query(
        `SELECT r.id, r.title, r.type, r.link, t.id AS topic_id, t.name AS topic, a.name AS area
         FROM resources r JOIN topics t ON t.id = r.topic_id JOIN skill_areas a ON a.id = t.area_id
         WHERE ($1::int = 0 OR r.topic_id = $1::int) ORDER BY a.name, t.name, r.id`, [topicId]);
    return { resources: r.rows.map((x) => ({ id: x.id, title: x.title, type: x.type, link: x.link,
                                              topicId: x.topic_id, topic: x.topic, area: x.area })) };
}

async function addResource(body) {
    const title = text(body.title, 255);
    const link = text(body.link, 500);
    if (!title || !link) throw httpError(400, "Title and link are required.");
    return inTransaction(async (db) => {
        const topicId = await upsertTopic(db, body.area, body.topic);
        const r = await db.query(
            "INSERT INTO resources (topic_id, title, type, link) VALUES ($1, $2, $3, $4) RETURNING id",
            [topicId, title, text(body.type, 20) || "Article", link]);
        return { id: r.rows[0].id };
    });
}

async function deleteResource(id) {
    const r = await pool.query("DELETE FROM resources WHERE id = $1 RETURNING id", [id]);
    if (!r.rows.length) throw httpError(404, "Resource not found.");
    return { deleted: true };
}

// =====================================================================
//  ANNOUNCEMENTS
// =====================================================================
async function listAnnouncements() {
    const r = await pool.query("SELECT id, title, body, audience, created_on FROM announcements ORDER BY created_on DESC, id DESC");
    return { announcements: r.rows.map((a) => ({ id: a.id, title: a.title, body: a.body, audience: a.audience, date: a.created_on })) };
}

async function addAnnouncement(body) {
    const title = text(body.title, 200);
    const msg = text(body.body, 2000);
    const audience = ["all", "student", "mentor"].includes(body.audience) ? body.audience : "all";
    if (!title || !msg) throw httpError(400, "Title and message are required.");
    const r = await pool.query(
        "INSERT INTO announcements (title, body, audience, created_on) VALUES ($1, $2, $3, $4) RETURNING id",
        [title, msg, audience, todayISO()]);
    return { id: r.rows[0].id };
}

async function deleteAnnouncement(id) {
    const r = await pool.query("DELETE FROM announcements WHERE id = $1 RETURNING id", [id]);
    if (!r.rows.length) throw httpError(404, "Announcement not found.");
    return { deleted: true };
}

// What a student or mentor sees on the dashboard (for their own audience).
async function announcementsFor(role) {
    const r = await pool.query(
        `SELECT id, title, body, created_on FROM announcements
         WHERE audience = 'all' OR audience = $1 ORDER BY created_on DESC, id DESC LIMIT 5`, [role]);
    return { announcements: r.rows.map((a) => ({ id: a.id, title: a.title, body: a.body, date: a.created_on })) };
}

module.exports = {
    getStats, listUsers, addUser, setStatus, deleteUser, assignMentor, autoAssign,
    getCompanies, createCompany, updateCompany, deleteCompany,
    getTaxonomy, listQuestions, addQuestion, updateQuestion, deleteQuestion,
    listSuggestions, approveSuggestion, rejectSuggestion,
    listResources, addResource, deleteResource,
    listAnnouncements, addAnnouncement, deleteAnnouncement, announcementsFor
};
