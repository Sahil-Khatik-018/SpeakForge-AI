import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import { isDBReady } from './config/db.js';
import errorHandler from './middleware/errorHandler.js';
import ApiError from './utils/ApiError.js';
import { createRateLimiter } from './middleware/rateLimiter.middleware.js';
import { sanitizeInput } from './middleware/sanitize.middleware.js';
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import practiceRoutes from "./routes/practice.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import contactRoutes from "./routes/contact.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import reviewRoutes from "./routes/review.routes.js";

const app = express();

app.set("trust proxy", 1);

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser / same-origin health checks without an Origin header
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new ApiError(403, "Not allowed by CORS"));
  },
  credentials: true,
};

const apiLimiter = createRateLimiter({
  name: "api",
  windowMs: 60 * 1000,
  max: 120,
  keyGenerator: (req) => req.ip || "unknown",
  message: "Too many requests from this IP. Please slow down.",
});

app.disable("x-powered-by");
app.use(helmet()); // Add security-focused HTTP headers to help protect the Express application against common web vulnerabilities.
app.use(cors(corsOptions)); // Restrict Cross-Origin Resource Sharing to configured frontend origins.
app.use(express.json({ limit: "100kb" })); // Parse incoming JSON request bodies with a safe size cap.
app.use(express.urlencoded({ extended: true, limit: "100kb" })); // Parse URL-encoded form data with a safe size cap.
app.use(sanitizeInput); // Strip MongoDB operators ($gt/$ne/.) and prototype-pollution keys across body, query, and params.
app.use(compression()); // Gzip JSON responses to cut bandwidth.
// Short logs in development; standard access logs in production. Health checks are skipped.
app.use(
  morgan(process.env.NODE_ENV === "production" ? "combined" : "dev", {
    skip: (req) => req.path === "/health",
  })
);

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "SpeakForge API is running."
    });
});

// Load balancers use this: it fails (503) when the database is unreachable,
// so traffic is sent to a healthy instance instead.
app.get("/health", (req, res) => {
    const db = isDBReady();
    res.status(db ? 200 : 503).json({
        success: db,
        status: db ? "ok" : "degraded",
    });
});

app.use("/api", apiLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/practice", practiceRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin", adminRoutes);

// Unknown API routes get a clean 404 instead of Express's HTML page.
app.use((req, res) => {
    res.status(404).json({ success: false, statusCode: 404, message: "Not found." });
});

app.use(errorHandler);

export default app;