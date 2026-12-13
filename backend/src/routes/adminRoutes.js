const express = require("express");
const c = require("../controllers/adminController");
const { auth, requireRole } = require("../middleware/auth");

const router = express.Router();

// Every route here needs a logged-in ADMIN.
router.use(auth, requireRole("admin"));

router.get("/stats", c.stats);

// users
router.get("/users", c.users);
router.post("/users", c.addUser);
router.patch("/users/:id/status", c.setStatus);
router.delete("/users/:id", c.deleteUser);
router.post("/users/:id/assign-mentor", c.assignMentor);
router.post("/auto-assign", c.autoAssign);

// companies
router.get("/companies", c.companies);
router.post("/companies", c.createCompany);
router.put("/companies/:id", c.updateCompany);
router.delete("/companies/:id", c.deleteCompany);

// question bank
router.get("/taxonomy", c.taxonomy);
router.get("/questions", c.questions);
router.post("/questions", c.addQuestion);
router.put("/questions/:id", c.updateQuestion);
router.delete("/questions/:id", c.deleteQuestion);

// mentor suggestions
router.get("/suggestions", c.suggestions);
router.post("/suggestions/:id/approve", c.approveSuggestion);
router.post("/suggestions/:id/reject", c.rejectSuggestion);

// resources
router.get("/resources", c.resources);
router.post("/resources", c.addResource);
router.delete("/resources/:id", c.deleteResource);

// announcements
router.get("/announcements", c.announcements);
router.post("/announcements", c.addAnnouncement);
router.delete("/announcements/:id", c.deleteAnnouncement);

module.exports = router;
