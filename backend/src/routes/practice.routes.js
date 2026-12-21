import express from "express";
import {
  getHistory,
  getPrompt,
  getSessionById,
  submitFeedbackRating,
  submitPractice,
  translateFeedback,
} from "../controllers/practice.controller.js";
import { protect, requireAdult, requireConsent } from "../middleware/auth.middleware.js";
import { createRateLimiter } from "../middleware/rateLimiter.middleware.js";
import upload from "../middleware/upload.middleware.js";

const router = express.Router();

const practiceSubmitLimiter = createRateLimiter({
  name: "practice-submit",
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: "Too many practice submissions. Please wait a few minutes and try again.",
});

// Each translation is one AI call, so it has its own limit.
const translateLimiter = createRateLimiter({
  name: "practice-translate",
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: "Too many translations. Please try again in an hour.",
});

// Get a practice prompt for the user to answer
router.get("/prompt", protect, requireConsent, requireAdult, getPrompt);

// List authenticated user's past practice sessions
router.get("/history", protect, requireConsent, requireAdult, getHistory);

// Submit a recorded answer: audio -> transcript -> AI evaluation -> saved result
router.post(
  "/submit",
  protect,
  requireConsent,
  requireAdult,
  practiceSubmitLimiter,
  upload.single("audio"),
  submitPractice
);

// Reopen a specific past practice session (strictly scoped to req.user._id)
router.get("/:id", protect, requireConsent, requireAdult, getSessionById);

// Show an answer's feedback in another language
router.post("/:id/translate", protect, requireConsent, requireAdult, translateLimiter, translateFeedback);

// Save one-tap feedback usefulness rating ("Was this feedback useful?")
router.patch("/:id/feedback", protect, requireConsent, requireAdult, submitFeedbackRating);

export default router;
