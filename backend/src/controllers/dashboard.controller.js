import asyncHandler from "../middleware/asyncHandler.js";
import PracticeSession from "../models/PracticeSession.js";
import { getNextUnlockInfo, getUnlockedLevels } from "../utils/progression.js";
import { getDailyPracticeLimit, getStartOfUtcDay } from "../utils/quota.js";

export const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const dailyLimit = getDailyPracticeLimit();
  const startOfDay = getStartOfUtcDay();

  const [scoreStats, todaySessions, latestSession] = await Promise.all([
    PracticeSession.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: null,
          totalSessions: { $sum: 1 },
          avgScore: { $avg: "$evaluation.overallScore" },
        },
      },
    ]),
    PracticeSession.countDocuments({
      userId,
      createdAt: { $gte: startOfDay },
    }),
    PracticeSession.findOne({ userId })
      .select("difficulty prompt evaluation.overallScore evaluation.summary createdAt")
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const totalSessions = scoreStats[0]?.totalSessions || 0;
  const averageScore =
    totalSessions > 0 ? Math.round(scoreStats[0].avgScore) : null;

  const effectiveCompleted = Math.max(
    Number(req.user.totalCompletedSessions) || 0,
    totalSessions
  );
  const progressContext = {
    speakingLevel: req.user.speakingLevel || "beginner",
    totalCompletedSessions: effectiveCompleted,
  };

  res.status(200).json({
    success: true,
    message: "Dashboard stats retrieved.",
    stats: {
      totalSessions,
      averageScore,
      todaySessions,
      dailyLimit,
      remainingToday: Math.max(0, dailyLimit - todaySessions),
      currentStreak: Number(req.user.currentStreak) || 0,
      longestStreak: Number(req.user.longestStreak) || 0,
      lastPracticeDayKey: req.user.lastPracticeDayKey || null,
      speakingLevel: progressContext.speakingLevel,
      unlockedLevels: getUnlockedLevels(progressContext),
      nextUnlock: getNextUnlockInfo(progressContext),
      latestSession: latestSession || null,
    },
  });
});
