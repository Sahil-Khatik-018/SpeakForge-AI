import asyncHandler from "../middleware/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import PracticeSession from "../models/PracticeSession.js";
import { findAllowedPrompt, TRACKS } from "../data/practicePrompts.js";
import { verifyAudioMagicBytes } from "../middleware/upload.middleware.js";
import { DIFFICULTY_LEVELS, getUnlockedLevels } from "../utils/progression.js";
import { getDailyPracticeLimit, getStartOfUtcDay, releaseDailySlot, reserveDailySlot } from "../utils/quota.js";
import {
  getPracticeHistory,
  getPracticePrompt,
  getPracticeSessionById,
  processPracticeSubmission,
  ratePracticeFeedback,
  translateSessionFeedback,
} from "../services/practice.service.js";

const MIN_AUDIO_BYTES = 1000;
const MIN_DURATION_SECONDS = 5;
const MAX_DURATION_SECONDS = 180;

const getProgressContext = async (user) => {
  const recorded = Number(user.totalCompletedSessions) || 0;
  const totalCompletedSessions =
    recorded > 0
      ? recorded
      : await PracticeSession.countDocuments({ userId: user._id });

  return {
    speakingLevel: user.speakingLevel || "beginner",
    totalCompletedSessions,
  };
};

export const getPrompt = asyncHandler(async (req, res) => {
  const rawDifficulty = req.query.difficulty;
  const difficulty =
    rawDifficulty === undefined ? "easy" : String(rawDifficulty).toLowerCase().trim();

  if (typeof rawDifficulty !== "undefined" && typeof rawDifficulty !== "string") {
    throw new ApiError(400, "Invalid difficulty parameter.");
  }

  if (!DIFFICULTY_LEVELS.includes(difficulty)) {
    throw new ApiError(400, "Unsupported practice difficulty level.");
  }

  const unlockedLevels = getUnlockedLevels(await getProgressContext(req.user));
  if (!unlockedLevels.includes(difficulty)) {
    throw new ApiError(
      403,
      `The "${difficulty}" level is locked. Complete more sessions to unlock it.`
    );
  }

  const track = req.query.track === undefined ? "general" : req.query.track;
  if (!TRACKS.includes(track)) {
    throw new ApiError(400, "Unsupported question type.");
  }

  const promptObj = getPracticePrompt(difficulty, track);

  res.status(200).json({
    success: true,
    message: "Practice prompt generated.",
    prompt: promptObj.prompt,
    difficulty: promptObj.difficulty,
    category: promptObj.category,
    roleplayContext: promptObj.roleplayContext,
    track: promptObj.track,
  });
});

export const submitPractice = asyncHandler(async (req, res) => {
  const { prompt, durationSeconds } = req.body;

  if (typeof prompt !== "string" || !prompt.trim()) {
    throw new ApiError(400, "A practice prompt is required.");
  }

  const promptObj = findAllowedPrompt(prompt);
  if (!promptObj) {
    throw new ApiError(400, "Invalid practice prompt selected.");
  }

  const unlockedLevels = getUnlockedLevels(await getProgressContext(req.user));
  if (!unlockedLevels.includes(promptObj.difficulty)) {
    throw new ApiError(
      403,
      `The "${promptObj.difficulty}" level is locked. Complete more sessions to unlock it.`
    );
  }

  if (!req.file) {
    throw new ApiError(400, "An audio recording is required.");
  }

  if (!req.file.buffer || req.file.buffer.length < MIN_AUDIO_BYTES) {
    throw new ApiError(
      400,
      "Recording appears to be empty. Please speak clearly and try again."
    );
  }

  if (!verifyAudioMagicBytes(req.file.buffer, req.file.mimetype)) {
    throw new ApiError(
      400,
      "Invalid or corrupted audio file payload."
    );
  }

  let validatedDuration = null;
  if (durationSeconds !== undefined && durationSeconds !== "") {
    const parsedDuration = Number(durationSeconds);
    if (!Number.isFinite(parsedDuration) || parsedDuration < MIN_DURATION_SECONDS) {
      throw new ApiError(
        400,
        `Recording is too short. Please speak for at least ${MIN_DURATION_SECONDS} seconds.`
      );
    }
    if (parsedDuration > MAX_DURATION_SECONDS) {
      throw new ApiError(
        400,
        `Recording is too long. Maximum allowed duration is ${MAX_DURATION_SECONDS} seconds.`
      );
    }
    validatedDuration = Math.round(parsedDuration);
  }

  const dailyLimit = getDailyPracticeLimit();
  const todayCount = await PracticeSession.countDocuments({
    userId: req.user._id,
    createdAt: { $gte: getStartOfUtcDay() },
  });

  const limitMessage = `Daily practice limit reached (${dailyLimit} practices per day). Please come back tomorrow.`;
  if (todayCount >= dailyLimit) {
    throw new ApiError(429, limitMessage);
  }

  // Atomic reservation: closes the gap where parallel requests all passed the count above.
  if (!(await reserveDailySlot(req.user._id, dailyLimit))) {
    throw new ApiError(429, limitMessage);
  }

  let result;
  try {
    result = await processPracticeSubmission({
      user: req.user,
      promptObj,
      audioBuffer: req.file.buffer,
      mimetype: req.file.mimetype,
      originalName: req.file.originalname,
      durationSeconds: validatedDuration,
    });
  } catch (err) {
    await releaseDailySlot(req.user._id);
    throw err;
  }
  const { session, user } = result;

  res.status(201).json({
    success: true,
    message: "Practice evaluated successfully.",
    session,
    user,
    remainingToday: Math.max(0, dailyLimit - (todayCount + 1)),
  });
});

export const getHistory = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const result = await getPracticeHistory(req.user._id, { page, limit });

  res.status(200).json({
    success: true,
    message: "Practice history retrieved.",
    ...result,
  });
});

export const getSessionById = asyncHandler(async (req, res) => {
  const session = await getPracticeSessionById(req.params.id, req.user._id);

  res.status(200).json({
    success: true,
    message: "Practice session retrieved.",
    session,
  });
});

export const translateFeedback = asyncHandler(async (req, res) => {
  const translation = await translateSessionFeedback(req.params.id, req.user._id, req.body.language);
  res.status(200).json({ success: true, translation });
});

export const submitFeedbackRating = asyncHandler(async (req, res) => {
  const { useful, reason } = req.body;
  const session = await ratePracticeFeedback(
    req.params.id,
    req.user._id,
    useful,
    reason
  );

  res.status(200).json({
    success: true,
    message: "Feedback rating saved.",
    session,
  });
});
