import express from "express";
import { googleLogin } from "../controllers/auth.controller.js";

const router = express.Router();

// Google Authentication
router.post("/google", googleLogin);

export default router;