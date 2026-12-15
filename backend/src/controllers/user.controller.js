import asyncHandler from "../middleware/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import User from "../models/User.js";
import PracticeSession from "../models/PracticeSession.js";
import ContactMessage from "../models/ContactMessage.js";
import ModelUsageLog from "../models/ModelUsageLog.js";
import AppReview from "../models/AppReview.js";
import {
  CURRENT_TERMS_VERSION,
  TERMS_AND_PRIVACY,
  sanitizeUser,
} from "../constants/legal.js";
import { SPEAKING_LEVELS } from "../utils/progression.js";

export const getTermsAndPrivacy = (req, res) => {
  res.status(200).json({
    success: true,
    terms: TERMS_AND_PRIVACY,
  });
};

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: sanitizeUser(req.user),
  });
});

export const acceptConsent = asyncHandler(async (req, res) => {
  const { isAdult, acceptTerms, speakingLevel } = req.body;

  if (isAdult !== true || acceptTerms !== true) {
    throw new ApiError(
      400,
      "You must confirm you are 18+ and accept the Terms & Privacy Policy."
    );
  }

  const resolvedLevel =
    speakingLevel === undefined
      ? req.user.speakingLevel || "beginner"
      : speakingLevel;

  if (
    typeof resolvedLevel !== "string" ||
    !SPEAKING_LEVELS.includes(resolvedLevel)
  ) {
    throw new ApiError(400, "Invalid speaking level selected.");
  }

  req.user.isAdultConfirmed = true;
  req.user.termsAcceptedVersion = CURRENT_TERMS_VERSION;
  req.user.privacyAcceptedAt = new Date();
  req.user.speakingLevel = resolvedLevel;
  await req.user.save();

  res.status(200).json({
    success: true,
    message: "Consent recorded.",
    user: sanitizeUser(req.user),
  });
});

export const exportMyData = asyncHandler(async (req, res) => {
  const sessions = await PracticeSession.find({ userId: req.user._id })
    .select("-__v -userId")
    .sort({ createdAt: -1 })
    .lean();

  const exportPayload = {
    exportedAt: new Date().toISOString(),
    account: sanitizeUser(req.user),
    practiceSessions: sessions,
  };

  res.setHeader("Content-Type", "application/json");
  res.setHeader(
    "Content-Disposition",
    'attachment; filename="speakforge-my-data.json"'
  );
  res.status(200).send(JSON.stringify(exportPayload, null, 2));
});

export const deleteMyAccount = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  await Promise.all([
    PracticeSession.deleteMany({ userId }),
    ContactMessage.deleteMany({ userId }),
    ModelUsageLog.deleteMany({ userId }),
    AppReview.deleteMany({ userId }),
    User.deleteOne({ _id: userId }),
  ]);

  res.status(200).json({
    success: true,
    message: "Your account and all associated practice data have been permanently deleted.",
  });
});
