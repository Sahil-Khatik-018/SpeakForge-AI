import express from "express";
import { submitContactMessage } from "../controllers/contact.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { createRateLimiter } from "../middleware/rateLimiter.middleware.js";

const router = express.Router();

const contactLimiter = createRateLimiter({
  name: "contact",
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: "Too many support requests. Please wait an hour and try again.",
});

router.post("/", protect, contactLimiter, submitContactMessage);

export default router;
