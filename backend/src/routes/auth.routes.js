import express from "express";
import { googleLogin } from "../controllers/auth.controller.js";
import { createRateLimiter } from "../middleware/rateLimiter.middleware.js";

const router = express.Router();

const authLimiter = createRateLimiter({
  name: "auth",
  windowMs: 15 * 60 * 1000,
  max: 25,
  keyGenerator: (req) => req.ip || "unknown",
  message: "Too many sign-in attempts. Please wait a few minutes and try again.",
});

// Google Authentication
router.post("/google", authLimiter, googleLogin);

export default router;