// Receives the request, calls the service, sends the reply.
const asyncHandler = require("../utils/asyncHandler");
const authService = require("../services/authService");

exports.register = asyncHandler(async (req, res) => {
    const result = await authService.register(req.body);
    res.status(201).json(result);
});

exports.login = asyncHandler(async (req, res) => {
    const result = await authService.login(req.body);
    res.json(result);
});

// Who am I? (used by pages to check the token and get fresh user info)
exports.me = asyncHandler(async (req, res) => {
    res.json({ user: await authService.publicUser(req.user) });
});
