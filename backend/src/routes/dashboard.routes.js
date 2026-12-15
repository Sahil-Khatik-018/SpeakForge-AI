import express from "express";
import { getDashboardStats } from "../controllers/dashboard.controller.js";
import { protect, requireConsent } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/stats", protect, requireConsent, getDashboardStats);

export default router;
