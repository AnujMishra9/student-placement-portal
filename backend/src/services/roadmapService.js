// The "brain" of the portal: builds a student's roadmap from the company's requirements.
const pool = require("../config/db");
const { addDays, diffDays } = require("../utils/dates");

// Level decides how many Easy questions are skipped:
//   Beginner = none, Intermediate = half of the Easy ones, Advanced = all Easy ones.
function pickQuestions(allQuestions, required, level) {
    const list = allQuestions.slice(0, required);              // first N questions of the topic
    const easy = list.filter((q) => q.difficulty === "Easy");
    const skip = level === "Advanced" ? easy.length : level === "Intermediate" ? Math.floor(easy.length / 2) : 0;
    const skipIds = new Set(easy.slice(0, skip).map((q) => q.id));
    const out = list.filter((q) => !skipIds.has(q.id));
    return out.length ? out : list;                            // never leave a topic empty
}

// Spread all topics evenly between start date and target date.
function makeDeadlines(topicIds, startDate, targetDate) {
    if (!topicIds.length) return [];
    const days = Math.max(topicIds.length, diffDays(targetDate, startDate));
    const per = days / topicIds.length;
    return topicIds.map((topicId, i) => ({ topicId, due: addDays(startDate, Math.round(per * (i + 1))) }));
}

// Loads everything for one student and returns the roadmap, or null if no company chosen yet.
// Each topic also keeps its picked questions (with solved flag) in "questions".
async function buildRoadmap(userId, db) {
    db = db || pool;
    const p = await db.query(
        `SELECT sp.company_id, sp.start_date, sp.target_date, c.name AS company_name
         FROM student_profiles sp JOIN companies c ON c.id = sp.company_id
         WHERE sp.user_id = $1`, [userId]);
    if (!p.rows.length) return null;
    const profile = p.rows[0];

    const reqs = await db.query(
        `SELECT cr.topic_id, cr.required_count, t.name AS topic, a.id AS area_id, a.name AS area
         FROM company_requirements cr
         JOIN topics t ON t.id = cr.topic_id
         JOIN skill_areas a ON a.id = t.area_id
         WHERE cr.company_id = $1
         ORDER BY cr.sort_order, cr.topic_id`, [profile.company_id]);

    const topicIds = reqs.rows.map((r) => r.topic_id);
    const qs = await db.query(
        `SELECT id, topic_id, title, difficulty, platform, link
         FROM questions WHERE topic_id = ANY($1::int[]) ORDER BY id`, [topicIds]);
    const lv = await db.query(
        `SELECT a.name AS area, sl.level FROM student_levels sl
         JOIN skill_areas a ON a.id = sl.area_id WHERE sl.user_id = $1`, [userId]);
    const pr = await db.query("SELECT question_id, solved_at FROM student_progress WHERE user_id = $1", [userId]);

    const levels = {};
    lv.rows.forEach((r) => { levels[r.area] = r.level; });
    const solvedMap = {};
    pr.rows.forEach((r) => { solvedMap[r.question_id] = r.solved_at; });
    const byTopic = {};
    qs.rows.forEach((q) => { (byTopic[q.topic_id] = byTopic[q.topic_id] || []).push(q); });

    // group topics into areas (areas keep the order of first appearance)
    const areas = [];
    reqs.rows.forEach((r) => {
        let area = areas.find((a) => a.areaId === r.area_id);
        if (!area) {
            area = { areaId: r.area_id, area: r.area, level: levels[r.area] || "Beginner", topics: [] };
            areas.push(area);
        }
        const picked = pickQuestions(byTopic[r.topic_id] || [], r.required_count, area.level);
        const questions = picked.map((q) => Object.assign({}, q, { solved: !!solvedMap[q.id], solvedAt: solvedMap[q.id] || null }));
        area.topics.push({
            topicId: r.topic_id, name: r.topic, area: r.area, required: r.required_count,
            questions, total: questions.length, solved: questions.filter((q) => q.solved).length
        });
    });
    areas.forEach((a) => {
        a.solved = a.topics.reduce((s, t) => s + t.solved, 0);
        a.total = a.topics.reduce((s, t) => s + t.total, 0);
    });
    const solved = areas.reduce((s, a) => s + a.solved, 0);
    const total = areas.reduce((s, a) => s + a.total, 0);

    return {
        company: { id: profile.company_id, name: profile.company_name },
        startDate: profile.start_date, targetDate: profile.target_date,
        areas, overall: { solved, total, pct: total ? Math.round((solved * 100) / total) : 0 }
    };
}

module.exports = { pickQuestions, makeDeadlines, buildRoadmap };
