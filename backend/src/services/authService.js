// Logic for registration and login (the controller only passes data to this file).
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

function httpError(status, message) {
    const err = new Error(message);
    err.status = status;
    return err;
}

function makeToken(user) {
    return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// Does this student already have a target company? (decides where the student goes after login)
async function hasProfile(userId) {
    const r = await pool.query("SELECT 1 FROM student_profiles WHERE user_id = $1 AND company_id IS NOT NULL", [userId]);
    return r.rowCount > 0;
}

async function publicUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        hasProfile: user.role === "student" ? await hasProfile(user.id) : null
    };
}

// The active mentor who currently has the fewest students.
async function pickMentor() {
    const r = await pool.query(
        `SELECT m.id
         FROM users m
         LEFT JOIN users s ON s.mentor_id = m.id AND s.role = 'student'
         WHERE m.role = 'mentor' AND m.status = 'active'
         GROUP BY m.id
         ORDER BY COUNT(s.id) ASC, m.id ASC
         LIMIT 1`
    );
    return r.rows.length ? r.rows[0].id : null;
}

async function register({ name, email, password }) {
    name = (name || "").trim();
    email = (email || "").trim().toLowerCase();
    password = password || "";

    if (!name) throw httpError(400, "Please enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(email)) throw httpError(400, "Please enter a valid email.");
    if (password.length < 6) throw httpError(400, "Password must be at least 6 characters.");

    const exists = await pool.query("SELECT 1 FROM users WHERE email = $1", [email]);
    if (exists.rowCount > 0) throw httpError(409, "This email is already registered.");

    const hash = await bcrypt.hash(password, 10);
    const mentorId = await pickMentor();

    // Only students can register themselves. Mentors are added/approved by the admin.
    const r = await pool.query(
        `INSERT INTO users (name, email, password_hash, role, status, mentor_id)
         VALUES ($1, $2, $3, 'student', 'active', $4)
         RETURNING id, name, email, role`,
        [name, email, hash, mentorId]
    );
    const user = r.rows[0];
    return { token: makeToken(user), user: await publicUser(user) };
}

async function login({ email, password, role }) {
    email = (email || "").trim().toLowerCase();
    password = password || "";
    if (!email || !password) throw httpError(400, "Please enter email and password.");

    const r = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    const user = r.rows[0];

    // Same message for "no such email" and "wrong password" (do not tell attackers which one failed)
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        throw httpError(401, "Wrong email or password.");
    }
    // The role chosen on the login page must match the account.
    if (role && role !== user.role) {
        throw httpError(403, "This account is not a " + role + " account. Choose the correct role.");
    }
    if (user.status === "blocked") throw httpError(403, "Your account is blocked. Contact the admin.");
    if (user.status === "pending") throw httpError(403, "Your account is waiting for admin approval.");

    return { token: makeToken(user), user: await publicUser(user) };
}

module.exports = { register, login, publicUser };
