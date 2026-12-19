import ModelUsageLog from "../models/ModelUsageLog.js";
import { getIstDateKey } from "../utils/streak.js";

const DAY_MS = 86_400_000;
const TIME_ZONE = "Asia/Kolkata";

/** The last `days` calendar days in India, oldest first. */
export const lastDayKeys = (days) =>
  Array.from({ length: days }, (_, i) => getIstDateKey(new Date(Date.now() - (days - 1 - i) * DAY_MS)));

export const startOfIstDay = (key) => new Date(`${key}T00:00:00+05:30`);

/** Groups documents by Indian calendar day. Days without any are filled with zeros. */
export const perDay = async (Model, days, fields) => {
  const keys = lastDayKeys(days);
  const rows = await Model.aggregate([
    { $match: { createdAt: { $gte: startOfIstDay(keys[0]) } } },
    { $group: { _id: { $dateToString: { date: "$createdAt", format: "%Y-%m-%d", timezone: TIME_ZONE } }, ...fields } },
  ]);
  const byDay = new Map(rows.map(({ _id, ...values }) => [_id, values]));
  const empty = Object.fromEntries(Object.keys(fields).map((name) => [name, 0]));
  return keys.map((date) => ({ date, ...empty, ...byDay.get(date) }));
};

const totals = {
  calls: { $sum: 1 },
  failed: { $sum: { $cond: [{ $eq: ["$status", "error"] }, 1, 0] } },
  inputTokens: { $sum: "$promptTokens" },
  // Thinking tokens are only part of the total, so output is everything that was not input.
  outputTokens: { $sum: { $subtract: ["$totalTokens", "$promptTokens"] } },
  audioSeconds: { $sum: "$audioSeconds" },
};

const readLimit = (name) => Math.max(0, Number(process.env[name]) || 0);

/**
 * How much of each daily limit is used. It counts the last 24 hours, whatever time the provider
 * resets, so "left" is never shown higher than it really is.
 */
const getLimits = async () => {
  const rows = await ModelUsageLog.aggregate([
    { $match: { createdAt: { $gte: new Date(Date.now() - DAY_MS) } } },
    { $group: { _id: "$provider", calls: { $sum: 1 }, tokens: { $sum: "$totalTokens" }, audioSeconds: { $sum: "$audioSeconds" } } },
  ]);
  const used = (provider, field) => rows.find((row) => row._id === provider)?.[field] || 0;
  return [
    { key: "geminiTokens", label: "Gemini tokens", used: used("gemini", "tokens"), limit: readLimit("GEMINI_DAILY_TOKENS"), setting: "GEMINI_DAILY_TOKENS" },
    { key: "geminiCalls", label: "Gemini calls", used: used("gemini", "calls"), limit: readLimit("GEMINI_DAILY_REQUESTS"), setting: "GEMINI_DAILY_REQUESTS" },
    { key: "groqAudio", label: "Groq audio seconds", used: Math.ceil(used("groq", "audioSeconds")), limit: readLimit("GROQ_DAILY_AUDIO_SECONDS"), setting: "GROQ_DAILY_AUDIO_SECONDS" },
    { key: "groqCalls", label: "Groq calls", used: used("groq", "calls"), limit: readLimit("GROQ_DAILY_REQUESTS"), setting: "GROQ_DAILY_REQUESTS" },
  ];
};

export const getAiUsage = async (days) => {
  const since = { $match: { createdAt: { $gte: startOfIstDay(lastDayKeys(days)[0]) } } };
  const [limits, daily, models, people] = await Promise.all([
    getLimits(),
    perDay(ModelUsageLog, days, totals),
    ModelUsageLog.aggregate([
      since,
      { $group: { _id: { provider: "$provider", model: "$model" }, ...totals, latencyMs: { $avg: "$latencyMs" } } },
      { $sort: { calls: -1 } },
    ]),
    ModelUsageLog.aggregate([
      since,
      { $match: { userId: { $ne: null } } },
      { $group: { _id: "$userId", calls: { $sum: 1 }, tokens: { $sum: "$totalTokens" }, audioSeconds: { $sum: "$audioSeconds" } } },
      { $sort: { tokens: -1 } },
      { $limit: 5 },
      { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user", pipeline: [{ $project: { name: 1, username: 1, profilePicture: 1, avatarSeed: 1 } }] } },
      { $unwind: "$user" },
    ]),
  ]);
  return { limits, daily, models: models.map(({ _id, ...row }) => ({ ..._id, ...row })), people };
};
