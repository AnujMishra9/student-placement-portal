// Unknown /api URL
function notFound(req, res, next) {
    if (req.originalUrl.startsWith("/api")) {
        return res.status(404).json({ message: "API route not found: " + req.method + " " + req.originalUrl });
    }
    next();
}

// Any error thrown inside a route ends up here
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
    console.error(err);
    const status = err.status || 500;
    res.status(status).json({ message: status === 500 ? "Something went wrong on the server." : err.message });
}

module.exports = { notFound, errorHandler };
