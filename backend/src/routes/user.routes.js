import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
  acceptConsent,
  deleteMyAccount,
  exportMyData,
  getCurrentUser,
  getTermsAndPrivacy,
} from "../controllers/user.controller.js";

const router = express.Router();

router.get("/terms", getTermsAndPrivacy);
router.get("/me", protect, getCurrentUser);
router.post("/consent", protect, acceptConsent);
router.get("/export", protect, exportMyData);
router.delete("/me", protect, deleteMyAccount);

export default router;
