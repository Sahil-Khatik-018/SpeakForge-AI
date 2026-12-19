import express from "express";
import {
  getAiOverview,
  getAlerts,
  getOverview,
  getUser,
  listAdminLogs,
  listAiCalls,
  listMessages,
  listReviews,
  requestAdminCode,
  searchUsers,
  updateMessage,
  updateReview,
  updateUser,
  verifyAdminCode,
} from "../controllers/admin.controller.js";
import { adminOnly, requireAdminSession } from "../middleware/admin.middleware.js";
import { protect } from "../middleware/auth.middleware.js";
import { createRateLimiter } from "../middleware/rateLimiter.middleware.js";

const router = express.Router();

const codeLimiter = createRateLimiter({
  name: "admin-code",
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many attempts. Please wait 15 minutes.",
});

// Every route below is for listed admins only.
router.use(protect, adminOnly);
router.post("/code", codeLimiter, requestAdminCode);
router.post("/code/verify", codeLimiter, verifyAdminCode);

// Every route below also needs a confirmed admin session.
router.use(requireAdminSession);
router.get("/overview", getOverview);
router.get("/alerts", getAlerts);
router.get("/ai", getAiOverview);
router.get("/ai/calls", listAiCalls);
router.get("/messages", listMessages);
router.patch("/messages/:id", updateMessage);
router.post("/users/search", searchUsers);
router.get("/users/:id", getUser);
router.patch("/users/:id", updateUser);
router.get("/reviews", listReviews);
router.patch("/reviews/:id", updateReview);
router.get("/logs", listAdminLogs);

export default router;
