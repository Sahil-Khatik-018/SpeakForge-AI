import express from "express";
import { protect, requireAdult, requireConsent } from "../middleware/auth.middleware.js";
import { createRateLimiter } from "../middleware/rateLimiter.middleware.js";
import {
  deleteMyReview,
  getMyReview,
  getPublicReviews,
  upsertMyReview,
} from "../controllers/review.controller.js";

const router = express.Router();

const reviewWriteLimiter = createRateLimiter({
  name: "review-write",
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: "Too many review updates. Please try again later.",
});

router.get("/public", getPublicReviews);
router.get("/me", protect, requireConsent, requireAdult, getMyReview);
router.post("/", protect, requireConsent, requireAdult, reviewWriteLimiter, upsertMyReview);
router.delete("/me", protect, requireConsent, deleteMyReview);

export default router;
