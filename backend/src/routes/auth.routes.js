import express from "express";
import {
  googleLogin,
  passwordLogin,
  requestPasswordReset,
  requestSignup,
  resetPassword,
  verifySignup,
} from "../controllers/auth.controller.js";
import { keyedHash } from "../utils/crypto.js";
import { createRateLimiter } from "../middleware/rateLimiter.middleware.js";

const router = express.Router();

const authLimiter = createRateLimiter({
  name: "auth",
  windowMs: 15 * 60 * 1000,
  max: 25,
  keyGenerator: (req) => req.ip || "unknown",
  message: "Too many sign-in attempts. Please wait a few minutes and try again.",
});

// Counted per network. Generous, because a whole college can share one IP address.
const passwordAuthLimiter = createRateLimiter({
  name: "password-auth",
  windowMs: 15 * 60 * 1000,
  max: 60,
  keyGenerator: (req) => req.ip || "unknown",
  message: "Too many attempts from this network. Please wait a few minutes.",
});

// Counted per account, so one account cannot be guessed or flooded with emails from many networks.
const perAccount = (name, field, max, message) =>
  createRateLimiter({
    name,
    windowMs: 15 * 60 * 1000,
    max,
    keyGenerator: (req) => keyedHash(String(req.body?.[field]).trim().toLowerCase()),
    message,
  });
const accountLoginLimiter = perAccount("login-account", "identifier", 10, "Too many attempts for this account. Wait 15 minutes or reset your password.");
const codeEmailLimiter = perAccount("code-email", "email", 4, "We've sent several codes already. Please wait 15 minutes.");

router.post("/signup", passwordAuthLimiter, codeEmailLimiter, requestSignup);
router.post("/signup/verify", passwordAuthLimiter, verifySignup);
router.post("/login", passwordAuthLimiter, accountLoginLimiter, passwordLogin);
router.post("/password/forgot", passwordAuthLimiter, codeEmailLimiter, requestPasswordReset);
router.post("/password/reset", passwordAuthLimiter, resetPassword);

// Google Authentication
router.post("/google", authLimiter, googleLogin);

export default router;