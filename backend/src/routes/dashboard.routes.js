import express from "express";
import { getDashboardStats } from "../controllers/dashboard.controller.js";
import { protect, requireAdult, requireConsent } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/stats", protect, requireConsent, requireAdult, getDashboardStats);

export default router;
