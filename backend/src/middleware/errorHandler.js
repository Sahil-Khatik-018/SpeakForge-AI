import { isProduction } from "../config/env.js";

const GENERIC_SERVER_MESSAGE = "Something went wrong on our side. Please try again.";

const errorHandler = (err, req, res, _next) => {
  let statusCode = Number(err.statusCode || err.status) || 500;
  let message = err.message || "Internal Server Error";
  // Only errors we raised on purpose (ApiError) carry a message that is safe to show users.
  let safeToShow = err.name === "ApiError" || err.constructor?.name === "ApiError";

  // JWT verification errors should be 401 Unauthorized, not 500
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid or expired token. Please log in again.";
    safeToShow = true;
  }

  // Multer file validation errors (e.g. file too large) should be 400s, not 500s.
  if (err.name === "MulterError") {
    statusCode = 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "Audio file is too large." : "The upload could not be processed.";
    safeToShow = true;
  }

  // Mongoose invalid ObjectId cast errors
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid identifier.";
    safeToShow = true;
  }

  // Mongoose validation errors
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(" ");
    safeToShow = true;
  }

  // Mongoose duplicate key errors
  if (err.code === 11000) {
    statusCode = 409;
    message = "A record with this value already exists.";
    safeToShow = true;
  }

  // Malformed JSON bodies and oversized payloads from express.json()
  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Malformed request body.";
    safeToShow = true;
  }
  if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request is too large.";
    safeToShow = true;
  }

  if (statusCode < 400 || statusCode > 599) statusCode = 500;

  // Full details stay in the server log.
  if (statusCode >= 500) {
    console.error(`❌ Server Error on ${req.method} ${req.originalUrl || req.url}:`, err);
  } else {
    console.warn(`⚠️ [${statusCode}] ${req.method} ${req.originalUrl || req.url}: ${message}`);
  }

  // Never send internal error text (database, library, stack details) to the client.
  if (statusCode >= 500 && (isProduction() || !safeToShow)) {
    message = safeToShow ? message : GENERIC_SERVER_MESSAGE;
  }
  if (!safeToShow && statusCode < 500) {
    message = isProduction() ? "Request could not be completed." : message;
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    ...(safeToShow && err.field ? { field: err.field } : {}),
  });
};

export default errorHandler;
