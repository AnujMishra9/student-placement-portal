// Checks the login token on protected routes.
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");

// 1) auth: user must be logged in (valid token). Puts the user in req.user.
const auth = asyncHandler(async (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Please log in first." });

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        return res.status(401).json({ message: "Your session has expired. Please log in again." });
    }

    // Load the user again from the database, so a blocked or deleted user is stopped immediately.
    const result = await pool.query(
        "SELECT id, name, email, role, status, mentor_id FROM users WHERE id = $1",
        [payload.id]
    );
    const user = result.rows[0];
    if (!user) return res.status(401).json({ message: "User not found. Please log in again." });
    if (user.status !== "active") return res.status(403).json({ message: "Your account is not active." });

    req.user = user;
    next();
});

// 2) requireRole("admin") or requireRole("mentor", "admin"): only these roles may enter.
function requireRole(...roles) {
    return function (req, res, next) {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ message: "You do not have permission to do this." });
        }
        next();
    };
}

module.exports = { auth, requireRole };
