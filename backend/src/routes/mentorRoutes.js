const express = require("express");
const controller = require("../controllers/mentorController");
const { auth, requireRole } = require("../middleware/auth");

const router = express.Router();

// Every route here needs a logged-in MENTOR.
router.use(auth, requireRole("mentor"));

router.get("/students", controller.students);
router.get("/students/:id", controller.student);
router.post("/students/:id/feedback", controller.feedback);
router.post("/students/:id/tasks", controller.task);
router.post("/students/:id/sessions", controller.session);
router.post("/students/:id/deadlines/:topicId/extend", controller.extend);
router.post("/suggestions", controller.suggest);

module.exports = router;
