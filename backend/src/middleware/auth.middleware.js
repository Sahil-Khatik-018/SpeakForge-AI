import jwt from "jsonwebtoken";
import User from "../models/User.js";
import asyncHandler from "./asyncHandler.js";
import { adultFrom } from "../utils/birthDate.js";
import { getBirthDate } from "../utils/privateProfile.js";
import { needsConsent } from "../constants/legal.js";

export const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check Authorization Header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  // No Token
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authorized. No token provided.",
    });
  }

  // Verify Token (pinned to HS256 to prevent algorithm confusion attacks)
  const decoded = jwt.verify(token, process.env.JWT_SECRET, {
    algorithms: ["HS256"],
  });

  // Find User
  const user = await User.findById(decoded.id).select("-__v");

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "User not found.",
    });
  }

  // The password was changed after this token was issued.
  if ((decoded.v ?? 0) !== user.tokenVersion) {
    return res.status(401).json({
      success: false,
      message: "Please sign in again.",
    });
  }

  // 401 so the app signs the user out; signing in again explains why.
  if (!user.isActive) {
    return res.status(401).json({
      success: false,
      message: "Your account has been disabled. Please contact support.",
    });
  }

  req.user = user;

  next();
});

export const requireConsent = (req, res, next) => {
  if (needsConsent(req.user)) {
    return res.status(403).json({
      success: false,
      code: "CONSENT_REQUIRED",
      message:
        "Please confirm you are 18+ and accept the Terms & Privacy Policy before continuing.",
    });
  }

  next();
};

/** Runs after `requireConsent`. Everything past the birth date question needs a saved birth date of 18 or older. */
export const requireAdult = (req, res, next) => {
  const birthDate = getBirthDate(req.user);
  if (!birthDate || adultFrom(birthDate)) {
    return res.status(403).json({
      success: false,
      code: "ADULT_REQUIRED",
      message: "SpeakForge is only for people who are 18 or older.",
    });
  }

  next();
};
