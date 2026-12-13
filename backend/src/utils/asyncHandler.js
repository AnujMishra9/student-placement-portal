// Wraps an async route function so that any error goes to the error handler
// (otherwise a failed database call would crash the request without a reply).
module.exports = function asyncHandler(fn) {
    return function (req, res, next) {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
