import User from "../models/User.js";

export const getDailyPracticeLimit = () => {
  const parsed = Number(process.env.DAILY_PRACTICE_LIMIT);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 10;
};

export const getStartOfUtcDay = () => {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
};

const utcDayKey = () => new Date().toISOString().slice(0, 10);

/**
 * Atomically takes one practice slot for today. Returns false when the limit is used up.
 * Because the check and the increment happen in one database operation, many parallel
 * requests from the same user can never get past the limit.
 */
export const reserveDailySlot = async (userId, limit) => {
  const today = utcDayKey();
  const result = await User.updateOne(
    { _id: userId, $or: [{ quotaDay: { $ne: today } }, { quotaUsed: { $lt: limit } }] },
    [
      {
        $set: {
          quotaUsed: { $cond: [{ $eq: ["$quotaDay", today] }, { $add: ["$quotaUsed", 1] }, 1] },
          quotaDay: today,
        },
      },
    ],
    { updatePipeline: true }
  );
  return result.modifiedCount === 1;
};

/** Gives a slot back when the submission failed, so errors do not eat the daily quota. */
export const releaseDailySlot = async (userId) => {
  await User.updateOne(
    { _id: userId, quotaDay: utcDayKey(), quotaUsed: { $gt: 0 } },
    { $inc: { quotaUsed: -1 } }
  ).catch((err) => console.warn("⚠️ Could not release daily slot:", err.message));
};
