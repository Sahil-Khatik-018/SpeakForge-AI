import jwt from "jsonwebtoken";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "./asyncHandler.js";
import { isAdminEmail } from "../utils/admin.js";

const AUDIENCE = "speakforge-admin";
const SESSION_HOURS = 2;

export const createAdminToken = (user) =>
  jwt.sign({ id: user._id, v: user.tokenVersion }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    audience: AUDIENCE,
    expiresIn: `${SESSION_HOURS}h`,
  });

/** Runs after `protect`. Everyone else gets the same 404 as a page that does not exist. */
export const adminOnly = (req, _res, next) => {
  next(isAdminEmail(req.user.email) ? undefined : new ApiError(404, "Not found."));
};

/** Runs after `adminOnly`. Needs the short-lived token given for the emailed code. */
export const requireAdminSession = asyncHandler(async (req, res, next) => {
  try {
    const session = jwt.verify(req.get("X-Admin-Token") || "", process.env.JWT_SECRET, {
      algorithms: ["HS256"],
      audience: AUDIENCE,
    });
    if (session.id === String(req.user._id) && session.v === req.user.tokenVersion) return next();
  } catch {
    // Missing, expired or forged: handled below.
  }
  return res.status(403).json({
    success: false,
    code: "ADMIN_CODE_REQUIRED",
    message: "Please confirm it's you with a new admin code.",
  });
});
