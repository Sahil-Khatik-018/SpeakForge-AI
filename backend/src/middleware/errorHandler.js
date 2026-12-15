const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // JWT verification errors should be 401 Unauthorized, not 500
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid or expired token. Please log in again.";
  }

  // Multer file validation errors (e.g. file too large) should be 400s, not 500s.
  if (err.name === "MulterError") {
    statusCode = 400;
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Audio file is too large."
        : `Upload error: ${err.message}`;
  }

  // Mongoose invalid ObjectId cast errors
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid identifier.";
  }

  // Mongoose validation errors
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(" ");
  }

  // Mongoose duplicate key errors
  if (err.code === 11000) {
    statusCode = 409;
    message = "A record with this value already exists.";
  }

  // Log server errors for visibility during development and production debugging
  if (statusCode >= 500) {
    console.error("❌ Server Error:", err);
  } else {
    console.warn(`⚠️ [${statusCode}] ${req.method} ${req.originalUrl || req.url}: ${message}`);
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
  });
};

export default errorHandler;