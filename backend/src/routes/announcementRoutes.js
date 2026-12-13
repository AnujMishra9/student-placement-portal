const express = require("express");
const c = require("../controllers/adminController");
const { auth, requireRole } = require("../middleware/auth");

const router = express.Router();

// Students and mentors read the announcements meant for them.
router.get("/", auth, requireRole("student", "mentor"), c.myAnnouncements);

module.exports = router;
