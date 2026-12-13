const express = require("express");
const controller = require("../controllers/studentController");
const { auth, requireRole } = require("../middleware/auth");

const router = express.Router();

// Every route here needs a logged-in STUDENT.
router.use(auth, requireRole("student"));

// company + roadmap
router.get("/companies", controller.companies);
router.get("/profile", controller.profile);
router.post("/onboard", controller.onboard);
router.get("/roadmap", controller.roadmap);

// daily work
router.get("/practice/:topicId", controller.practice);
router.post("/progress/:questionId/toggle", controller.toggleSolved);
router.put("/notes/:topicId", controller.saveNote);
router.get("/deadlines", controller.deadlines);
router.post("/tasks/:id/toggle", controller.toggleTask);
router.get("/mentor", controller.mentor);
router.put("/links", controller.saveLinks);
router.get("/dashboard", controller.dashboard);

module.exports = router;
