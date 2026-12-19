import express from "express";
import { protect, requireAdult, requireConsent } from "../middleware/auth.middleware.js";
import { createRateLimiter } from "../middleware/rateLimiter.middleware.js";
import {
  acceptConsent,
  changeMyPassword,
  deleteMyAccount,
  exportMyData,
  getCurrentUser,
  getMyProfile,
  getTermsAndPrivacy,
  saveBirthDate,
  updateMyProfile,
} from "../controllers/user.controller.js";

const router = express.Router();

const profileLimiter = createRateLimiter({
  name: "profile",
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: "Too many changes. Please wait a few minutes.",
});

const passwordLimiter = createRateLimiter({
  name: "password-change",
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: "Too many attempts. Please wait 15 minutes.",
});

router.get("/terms", getTermsAndPrivacy);
router.get("/me", protect, getCurrentUser);
router.post("/consent", protect, acceptConsent);
router.post("/birth-date", protect, requireConsent, profileLimiter, saveBirthDate);
router.get("/profile", protect, requireConsent, requireAdult, getMyProfile);
router.patch("/profile", protect, requireConsent, requireAdult, profileLimiter, updateMyProfile);
router.put("/password", protect, passwordLimiter, changeMyPassword);
router.get("/export", protect, exportMyData);
router.delete("/me", protect, deleteMyAccount);

export default router;
