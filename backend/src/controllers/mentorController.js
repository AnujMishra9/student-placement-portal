const asyncHandler = require("../utils/asyncHandler");
const mentor = require("../services/mentorService");

function id(v) { return parseInt(v, 10) || 0; }

exports.students = asyncHandler(async (req, res) => {
    res.json(await mentor.listStudents(req.user.id));
});
exports.student = asyncHandler(async (req, res) => {
    res.json(await mentor.getStudent(req.user.id, id(req.params.id)));
});
exports.feedback = asyncHandler(async (req, res) => {
    res.status(201).json(await mentor.addFeedback(req.user.id, id(req.params.id), req.body));
});
exports.task = asyncHandler(async (req, res) => {
    res.status(201).json(await mentor.addTask(req.user.id, id(req.params.id), req.body));
});
exports.session = asyncHandler(async (req, res) => {
    res.status(201).json(await mentor.addSession(req.user.id, id(req.params.id), req.body));
});
exports.extend = asyncHandler(async (req, res) => {
    res.json(await mentor.extendDeadline(req.user.id, id(req.params.id), id(req.params.topicId), req.body.days));
});
exports.suggest = asyncHandler(async (req, res) => {
    res.status(201).json(await mentor.suggestQuestion(req.user.id, req.body));
});
