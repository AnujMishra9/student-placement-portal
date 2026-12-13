const asyncHandler = require("../utils/asyncHandler");
const admin = require("../services/adminService");

const id = (v) => parseInt(v, 10) || 0;
// small helper: wraps a service call into a controller
const send = (fn, status) => asyncHandler(async (req, res) => {
    const result = await fn(req);
    res.status(status || 200).json(result);
});

exports.stats = send(() => admin.getStats());

exports.users = send((req) => admin.listUsers(req.query.role, req.query.q));
exports.addUser = send((req) => admin.addUser(req.body), 201);
exports.setStatus = send((req) => admin.setStatus(req.user.id, id(req.params.id), req.body.status));
exports.deleteUser = send((req) => admin.deleteUser(req.user.id, id(req.params.id)));
exports.assignMentor = send((req) => admin.assignMentor(id(req.params.id), id(req.body.mentorId)));
exports.autoAssign = send(() => admin.autoAssign());

exports.companies = send(() => admin.getCompanies());
exports.createCompany = send((req) => admin.createCompany(req.body), 201);
exports.updateCompany = send((req) => admin.updateCompany(id(req.params.id), req.body));
exports.deleteCompany = send((req) => admin.deleteCompany(id(req.params.id)));

exports.taxonomy = send(() => admin.getTaxonomy());
exports.questions = send((req) => admin.listQuestions(req.query));
exports.addQuestion = send((req) => admin.addQuestion(req.body), 201);
exports.updateQuestion = send((req) => admin.updateQuestion(id(req.params.id), req.body));
exports.deleteQuestion = send((req) => admin.deleteQuestion(id(req.params.id)));

exports.suggestions = send((req) => admin.listSuggestions(req.query.status));
exports.approveSuggestion = send((req) => admin.approveSuggestion(id(req.params.id)));
exports.rejectSuggestion = send((req) => admin.rejectSuggestion(id(req.params.id)));

exports.resources = send((req) => admin.listResources(req.query.topicId));
exports.addResource = send((req) => admin.addResource(req.body), 201);
exports.deleteResource = send((req) => admin.deleteResource(id(req.params.id)));

exports.announcements = send(() => admin.listAnnouncements());
exports.addAnnouncement = send((req) => admin.addAnnouncement(req.body), 201);
exports.deleteAnnouncement = send((req) => admin.deleteAnnouncement(id(req.params.id)));

// for students and mentors (not admin only)
exports.myAnnouncements = send((req) => admin.announcementsFor(req.user.role));
