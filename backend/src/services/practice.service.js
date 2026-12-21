import mongoose from "mongoose";
import { getRandomPromptByDifficulty } from "../data/practicePrompts.js";
import { transcribeAudio } from "./speechToText/speechToText.service.js";
import { evaluateTranscript, translateFeedback } from "./aiEvaluation/aiEvaluation.service.js";
import { FEEDBACK_LANGUAGES } from "../constants/profileOptions.js";
import PracticeSession from "../models/PracticeSession.js";
import User from "../models/User.js";
import ModelUsageLog from "../models/ModelUsageLog.js";
import ApiError from "../utils/ApiError.js";
import { computeSpeechMetrics } from "../utils/speechMetrics.js";
import { computeNextStreak } from "../utils/streak.js";
import { sanitizeUser } from "../constants/legal.js";

export const getPracticePrompt = (difficulty = "easy", track = "general") => {
  return getRandomPromptByDifficulty(difficulty, track);
};

const recordUsageLogs = async (entries) => {
  if (!entries.length) return;
  try {
    await ModelUsageLog.insertMany(entries, { ordered: false });
  } catch (err) {
    console.warn("⚠️ Failed to record AI model usage log:", err.message);
  }
};

/**
 * Runs the full practice submission pipeline: audio -> transcript + timestamps ->
 * real speech habit metrics -> AI evaluation -> persisted session + user streak.
 */
export const processPracticeSubmission = async ({
  user,
  promptObj,
  audioBuffer,
  mimetype,
  originalName,
  durationSeconds = null,
}) => {
  const userId = user._id;
  const usageEntries = [];
  const collectUsage = (entry) => {
    usageEntries.push({
      userId,
      audioSeconds: entry.stage === "stt" ? Number(durationSeconds) || 0 : 0,
      ...entry,
    });
  };

  try {
    const sttResult = await transcribeAudio(
      audioBuffer,
      mimetype,
      originalName,
      {
        includeDetails: true,
        onUsage: collectUsage,
      }
    );

    const transcript =
      typeof sttResult === "string" ? sttResult : sttResult.text;
    const speechMetrics = computeSpeechMetrics({
      transcript,
      durationSeconds,
      audioDuration: sttResult?.duration,
      segments: sttResult?.segments,
      words: sttResult?.words,
    });

    const language = FEEDBACK_LANGUAGES[user.feedbackLanguage] ? user.feedbackLanguage : null;
    const { translation, ...evaluation } = await evaluateTranscript(transcript, promptObj.prompt, {
      difficulty: promptObj.difficulty,
      roleplayContext: promptObj.roleplayContext,
      speechMetrics,
      languageName: language ? FEEDBACK_LANGUAGES[language] : null,
      onUsage: collectUsage,
    });

    const session = await PracticeSession.create({
      userId,
      difficulty: promptObj.difficulty,
      prompt: promptObj.prompt,
      transcript,
      evaluation,
      translations: language && translation ? [{ language, ...translation }] : [],
      speechMetrics,
      durationSeconds: Number.isFinite(Number(durationSeconds))
        ? Number(durationSeconds)
        : speechMetrics.spokenDurationSeconds || null,
    });

    const streakUpdate = computeNextStreak(user);
    user.currentStreak = streakUpdate.currentStreak;
    user.longestStreak = streakUpdate.longestStreak;
    user.lastPracticeDayKey = streakUpdate.lastPracticeDayKey;
    user.totalCompletedSessions = (Number(user.totalCompletedSessions) || 0) + 1;
    // $inc keeps the counter right even when two answers finish at the same moment.
    await User.updateOne(
      { _id: userId },
      {
        $set: {
          currentStreak: streakUpdate.currentStreak,
          longestStreak: streakUpdate.longestStreak,
          lastPracticeDayKey: streakUpdate.lastPracticeDayKey,
        },
        $inc: { totalCompletedSessions: 1 },
      }
    );

    await recordUsageLogs(
      usageEntries.map((entry) => ({ ...entry, sessionId: session._id }))
    );

    return {
      session,
      user: sanitizeUser(user),
    };
  } catch (err) {
    await recordUsageLogs(usageEntries);
    throw err;
  }
};

export const getPracticeHistory = async (userId, { page = 1, limit = 20 } = {}) => {
  const safePage = Math.max(1, Math.floor(Number(page) || 1));
  const safeLimit = Math.min(50, Math.max(1, Math.floor(Number(limit) || 20)));
  const skip = (safePage - 1) * safeLimit;

  const [sessions, total] = await Promise.all([
    PracticeSession.find({ userId })
      .select(
        "difficulty prompt evaluation.overallScore evaluation.clarity evaluation.fillerWordCount evaluation.fillerWords evaluation.suggestions evaluation.summary speechMetrics.wordsPerMinute speechMetrics.spokenDurationSeconds durationSeconds feedbackUseful createdAt"
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    PracticeSession.countDocuments({ userId }),
  ]);

  return {
    sessions,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
};

export const getPracticeSessionById = async (sessionId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw new ApiError(400, "Invalid practice session ID.");
  }

  const session = await PracticeSession.findOne({ _id: sessionId, userId })
    .select("-__v")
    .lean();

  if (!session) {
    throw new ApiError(404, "Practice session not found.");
  }

  return session;
};

/** Adds the feedback of one of the user's answers in another language. Each language is made once and kept. */
export const translateSessionFeedback = async (sessionId, userId, language) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw new ApiError(400, "Invalid practice session ID.");
  }
  if (typeof language !== "string" || !Object.hasOwn(FEEDBACK_LANGUAGES, language)) {
    throw new ApiError(400, "Choose one of the languages.", "language");
  }

  const session = await PracticeSession.findOne({ _id: sessionId, userId })
    .select("evaluation.summary evaluation.strengths evaluation.weaknesses evaluation.suggestions translations")
    .lean();
  if (!session) throw new ApiError(404, "Practice session not found.");

  const existing = session.translations?.find((t) => t.language === language);
  if (existing) return existing;

  const usageEntries = [];
  try {
    const { summary, strengths, weaknesses, suggestions } = session.evaluation;
    const translated = await translateFeedback({ summary, strengths, weaknesses, suggestions }, FEEDBACK_LANGUAGES[language], {
      onUsage: (entry) => usageEntries.push({ userId, sessionId: session._id, audioSeconds: 0, ...entry }),
    });
    const entry = { language, ...translated };
    // Two taps at once still save only one copy per language.
    await PracticeSession.updateOne(
      { _id: session._id, userId, "translations.language": { $ne: language } },
      { $push: { translations: entry } }
    );
    return entry;
  } finally {
    await recordUsageLogs(usageEntries);
  }
};

const ALLOWED_FEEDBACK_REASONS = [
  "transcript_error",
  "unfair_score",
  "generic_tips",
];

export const ratePracticeFeedback = async (
  sessionId,
  userId,
  useful,
  reason = null
) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw new ApiError(400, "Invalid practice session ID.");
  }

  if (typeof useful !== "boolean") {
    throw new ApiError(400, "Feedback rating must be a boolean.");
  }

  let cleanReason = null;
  if (!useful && reason !== null && reason !== undefined && reason !== "") {
    if (
      typeof reason !== "string" ||
      !ALLOWED_FEEDBACK_REASONS.includes(reason)
    ) {
      throw new ApiError(400, "Invalid feedback reason.");
    }
    cleanReason = reason;
  }

  const session = await PracticeSession.findOneAndUpdate(
    { _id: sessionId, userId },
    {
      feedbackUseful: useful,
      feedbackReason: cleanReason,
      feedbackRatedAt: new Date(),
    },
    { returnDocument: "after" }
  )
    .select("-__v")
    .lean();

  if (!session) {
    throw new ApiError(404, "Practice session not found.");
  }

  return session;
};
