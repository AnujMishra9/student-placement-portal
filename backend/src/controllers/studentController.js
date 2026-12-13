const asyncHandler = require("../utils/asyncHandler");
const studentService = require("../services/studentService");
const work = require("../services/studentWorkService");

function intParam(v) { return parseInt(v, 10) || 0; }

// ----- part 1: company + roadmap -----
exports.companies = asyncHandler(async (req, res) => {
    res.json({ companies: await studentService.listCompanies() });
});
exports.profile = asyncHandler(async (req, res) => {
    res.json(await studentService.getProfile(req.user.id));
});
exports.onboard = asyncHandler(async (req, res) => {
    res.json(await studentService.onboard(req.user.id, req.body));
});
exports.roadmap = asyncHandler(async (req, res) => {
    res.json(await studentService.getRoadmap(req.user.id));
});

// ----- part 2: daily work -----
exports.practice = asyncHandler(async (req, res) => {
    res.json(await work.getPractice(req.user.id, intParam(req.params.topicId)));
});
exports.toggleSolved = asyncHandler(async (req, res) => {
    res.json(await work.toggleSolved(req.user.id, intParam(req.params.questionId)));
});
exports.saveNote = asyncHandler(async (req, res) => {
    res.json(await work.saveNote(req.user.id, intParam(req.params.topicId), req.body.note));
});
exports.deadlines = asyncHandler(async (req, res) => {
    res.json(await work.getDeadlines(req.user.id));
});
exports.toggleTask = asyncHandler(async (req, res) => {
    res.json(await work.toggleTask(req.user.id, intParam(req.params.id)));
});
exports.mentor = asyncHandler(async (req, res) => {
    res.json(await work.getMentorPage(req.user.id, req.user.mentor_id));
});
exports.saveLinks = asyncHandler(async (req, res) => {
    res.json(await work.saveLinks(req.user.id, req.body.resume, req.body.project));
});
exports.dashboard = asyncHandler(async (req, res) => {
    res.json(await work.getDashboard(req.user));
});
