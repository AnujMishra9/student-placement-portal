// Student features: company list, onboarding, profile, roadmap.
const pool = require("../config/db");
const { todayISO, addDays, diffDays, isValidISO } = require("../utils/dates");
const { makeDeadlines, buildRoadmap } = require("./roadmapService");

function httpError(status, message) {
    const err = new Error(message);
    err.status = status;
    return err;
}
const LEVELS = ["Beginner", "Intermediate", "Advanced"];

// All companies with their areas and topics (for the "select company" page).
async function listCompanies() {
    const r = await pool.query(
        `SELECT c.id, c.name, c.note, a.id AS area_id, a.name AS area, t.id AS topic_id, t.name AS topic, cr.required_count
         FROM companies c
         LEFT JOIN company_requirements cr ON cr.company_id = c.id
         LEFT JOIN topics t ON t.id = cr.topic_id
         LEFT JOIN skill_areas a ON a.id = t.area_id
         ORDER BY c.id, cr.sort_order, cr.topic_id`);
    const companies = [];
    r.rows.forEach((row) => {
        let c = companies.find((x) => x.id === row.id);
        if (!c) { c = { id: row.id, name: row.name, note: row.note, areas: [] }; companies.push(c); }
        if (!row.topic_id) return;
        let a = c.areas.find((x) => x.areaId === row.area_id);
        if (!a) { a = { areaId: row.area_id, area: row.area, topics: [] }; c.areas.push(a); }
        a.topics.push({ topicId: row.topic_id, name: row.topic, required: row.required_count });
    });
    return companies;
}

async function getProfile(userId) {
    const p = await pool.query(
        `SELECT sp.company_id, sp.start_date, sp.target_date, sp.resume_link, sp.project_link, c.name AS company_name
         FROM student_profiles sp LEFT JOIN companies c ON c.id = sp.company_id
         WHERE sp.user_id = $1`, [userId]);
    if (!p.rows.length || !p.rows[0].company_id) return { onboarded: false };
    const row = p.rows[0];
    const lv = await pool.query(
        `SELECT a.name AS area, sl.level FROM student_levels sl
         JOIN skill_areas a ON a.id = sl.area_id WHERE sl.user_id = $1`, [userId]);
    const levels = {};
    lv.rows.forEach((l) => { levels[l.area] = l.level; });
    return {
        onboarded: true,
        company: { id: row.company_id, name: row.company_name },
        startDate: row.start_date, targetDate: row.target_date,
        resumeLink: row.resume_link, projectLink: row.project_link, levels
    };
}

// Student chooses company + target date + level per area. Creates deadlines for every topic.
async function onboard(userId, body) {
    const companyId = parseInt(body.companyId, 10);
    const levels = body.levels || {};
    let targetDate = body.targetDate;

    if (!companyId) throw httpError(400, "Please choose a company.");
    if (!targetDate) targetDate = addDays(todayISO(), 60);
    if (!isValidISO(targetDate)) throw httpError(400, "Target date is not valid.");
    if (diffDays(targetDate, todayISO()) < 7) throw httpError(400, "Target date must be at least 7 days from today.");

    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const comp = await client.query("SELECT id FROM companies WHERE id = $1", [companyId]);
        if (!comp.rows.length) throw httpError(404, "Company not found.");

        // profile: keep the old start date if the student is changing company
        await client.query(
            `INSERT INTO student_profiles (user_id, company_id, start_date, target_date)
             VALUES ($1, $2, CURRENT_DATE, $3)
             ON CONFLICT (user_id) DO UPDATE SET company_id = EXCLUDED.company_id, target_date = EXCLUDED.target_date`,
            [userId, companyId, targetDate]);

        // levels: one row per area of this company
        const areas = await client.query(
            `SELECT DISTINCT a.id, a.name FROM company_requirements cr
             JOIN topics t ON t.id = cr.topic_id JOIN skill_areas a ON a.id = t.area_id
             WHERE cr.company_id = $1`, [companyId]);
        for (const a of areas.rows) {
            const level = LEVELS.includes(levels[a.name]) ? levels[a.name] : "Beginner";
            await client.query(
                `INSERT INTO student_levels (user_id, area_id, level) VALUES ($1, $2, $3)
                 ON CONFLICT (user_id, area_id) DO UPDATE SET level = EXCLUDED.level`,
                [userId, a.id, level]);
        }

        // deadlines: remove the old ones and spread the new topics evenly
        const prof = await client.query("SELECT start_date FROM student_profiles WHERE user_id = $1", [userId]);
        const roadmap = await buildRoadmap(userId, client);
        const topicIds = roadmap.areas.flatMap((a) => a.topics.map((t) => t.topicId));
        await client.query("DELETE FROM topic_deadlines WHERE user_id = $1", [userId]);
        for (const d of makeDeadlines(topicIds, prof.rows[0].start_date, targetDate)) {
            await client.query(
                "INSERT INTO topic_deadlines (user_id, topic_id, due_date) VALUES ($1, $2, $3)",
                [userId, d.topicId, d.due]);
        }

        await client.query("COMMIT");
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
    return getProfile(userId);
}

// Roadmap for the page: same data, but without the long question lists.
async function getRoadmap(userId) {
    const rm = await buildRoadmap(userId);
    if (!rm) return { onboarded: false };
    rm.areas.forEach((a) => a.topics.forEach((t) => { delete t.questions; }));
    rm.onboarded = true;
    return rm;
}

module.exports = { listCompanies, getProfile, onboard, getRoadmap };
