function errorHandler(err, req, res, next) {
  console.error("Error:", err.message || err);
  res.status(err.statusCode || 500).json({
    error: err.message || "An unexpected error occurred.",
  });
}
module.exports = { errorHandler };