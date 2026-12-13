// Express application: middleware, routes and static pages
const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");

const pool = require("./config/db");
const asyncHandler = require("./utils/asyncHandler");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");
const mentorRoutes = require("./routes/mentorRoutes");
const adminRoutes = require("./routes/adminRoutes");
const announcementRoutes = require("./routes/announcementRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// ---------- API routes ----------
app.use("/api/auth", authRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/mentor", mentorRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/announcements", announcementRoutes);
// All backend APIs are now registered above.

// Health check: open http://localhost:5000/api/health in the browser
app.get("/api/health", asyncHandler(async (req, res) => {
    const result = await pool.query("SELECT COUNT(*) AS users FROM users");
    res.json({ status: "ok", database: "connected", users: result.rows[0].users });
}));

// ---------- Static pages (your Phase 1 HTML/CSS/JS) ----------
// The backend serves the front-end folders, so everything runs on ONE address.
const projectRoot = path.join(__dirname, "..", "..");
app.use("/Frontend-html", express.static(path.join(projectRoot, "Frontend-html")));
app.use("/Frontend-css", express.static(path.join(projectRoot, "Frontend-css")));
app.use("/JavaScript", express.static(path.join(projectRoot, "JavaScript")));

// React pages (built with "npm run build" inside the react-app folder) live at /app
const reactDist = path.join(projectRoot, "react-app", "dist");
app.use("/app", express.static(reactDist));
app.get("/app/*", (req, res, next) => {
    const index = path.join(reactDist, "index.html");
    if (!fs.existsSync(index)) {
        return res.status(503).send("The React app is not built yet. Open a terminal in the react-app folder and run: npm install, then npm run build");
    }
    res.sendFile(index);
});

app.get("/", (req, res) => res.redirect("/Frontend-html/login.html"));

// ---------- Errors (must be last) ----------
app.use(notFound);
app.use(errorHandler);

module.exports = app;
