import mongoose from "mongoose";
import AdminLog from "../models/AdminLog.js";
import AppReview from "../models/AppReview.js";
import ContactMessage from "../models/ContactMessage.js";
import ModelUsageLog from "../models/ModelUsageLog.js";
import PracticeSession from "../models/PracticeSession.js";
import User from "../models/User.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { createAdminToken } from "../middleware/admin.middleware.js";
import { getAiUsage, perDay } from "../services/aiUsage.service.js";
import { consumeEmailCode, sendEmailCode } from "../services/emailCode.service.js";
import ApiError from "../utils/ApiError.js";
import { isAdminEmail } from "../utils/admin.js";
import { privateProfile } from "../utils/privateProfile.js";

const PAGE_SIZE = 10;
const CHART_DAYS = 14;
const AI_RANGES = [7, 14, 30];

const logAction = (req, action, targetUser) =>
  AdminLog.create({ adminEmail: req.user.email, action, targetUser, ip: req.ip });

/** Runs a newest-first query one page at a time. A page past the end gives the last page. */
const paginate = async (query, page) => {
  const total = await query.model.countDocuments(query.getFilter());
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(pages, Math.max(1, Number.parseInt(page, 10) || 1));
  const items = await query.sort({ createdAt: -1, _id: -1 }).skip((current - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean();
  return { items, total, page: current, pageSize: PAGE_SIZE, pages };
};

const readId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid identifier.");
  return id;
};

/** "rahul@gmail.com" → "ra•••@gmail.com". The full address is only shown on the detail view. */
const maskEmail = (email) => email.replace(/^(.{1,2})[^@]*/, "$1•••");

// --- Admin sign-in ---------------------------------------------------------

export const requestAdminCode = asyncHandler(async (req, res) => {
  const requestId = await sendEmailCode({ purpose: "admin", email: req.user.email });
  res.status(200).json({ success: true, requestId });
});

export const verifyAdminCode = asyncHandler(async (req, res) => {
  const { requestId, code } = req.body;
  const record = await consumeEmailCode({ purpose: "admin", requestId, code });
  if (record.email !== req.user.email) throw new ApiError(400, "That code is wrong or has expired.", "code");
  await logAction(req, "Signed in to admin");
  res.status(200).json({ success: true, adminToken: createAdminToken(req.user) });
});

// --- Overview --------------------------------------------------------------

export const getOverview = asyncHandler(async (_req, res) => {
  const weekAgo = new Date(Date.now() - 7 * 86_400_000);

  const [users, proUsers, activeThisWeek, signups, practices, ratings] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ plan: "pro" }),
    PracticeSession.distinct("userId", { createdAt: { $gte: weekAgo } }),
    perDay(User, CHART_DAYS, { count: { $sum: 1 } }),
    perDay(PracticeSession, CHART_DAYS, { count: { $sum: 1 } }),
    PracticeSession.aggregate([
      { $match: { feedbackUseful: { $ne: null } } },
      { $group: { _id: null, total: { $sum: 1 }, useful: { $sum: { $cond: ["$feedbackUseful", 1, 0] } } } },
    ]),
  ]);

  res.status(200).json({
    success: true,
    overview: {
      users,
      proUsers,
      activeThisWeek: activeThisWeek.length,
      signups,
      practices,
      feedback: ratings[0] ? { total: ratings[0].total, useful: ratings[0].useful } : { total: 0, useful: 0 },
    },
  });
});

// --- AI use ----------------------------------------------------------------

export const getAiOverview = asyncHandler(async (req, res) => {
  const days = AI_RANGES.includes(Number(req.query.days)) ? Number(req.query.days) : AI_RANGES[0];
  res.status(200).json({ success: true, usage: await getAiUsage(days) });
});

export const listAiCalls = asyncHandler(async (req, res) => {
  const query = ModelUsageLog.find(req.query.failed === "true" ? { status: "error" } : {})
    .select("provider model stage status promptTokens totalTokens audioSeconds latencyMs createdAt userId")
    .populate("userId", "name username");
  res.status(200).json({ success: true, ...(await paginate(query, req.query.page)) });
});

// --- Alerts ----------------------------------------------------------------

/** Small and cheap: the panel asks for this every few seconds to show live notifications. */
export const getAlerts = asyncHandler(async (_req, res) => {
  const [newMessages, pendingReviews, latest] = await Promise.all([
    ContactMessage.countDocuments({ status: "new" }),
    AppReview.countDocuments({ isApproved: false }),
    ContactMessage.findOne({ status: "new" }).sort({ createdAt: -1 }).select("subject name").lean(),
  ]);
  res.status(200).json({ success: true, newMessages, pendingReviews, latest });
});

// --- Help inbox ------------------------------------------------------------

const MESSAGE_STATUSES = ["new", "reviewed", "resolved"];

export const listMessages = asyncHandler(async (req, res) => {
  const { status, page } = req.query;
  const filter = MESSAGE_STATUSES.includes(status) ? { status } : {};
  res.status(200).json({ success: true, ...(await paginate(ContactMessage.find(filter).select("-__v"), page)) });
});

export const updateMessage = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!MESSAGE_STATUSES.includes(status)) throw new ApiError(400, "Choose a valid status.");
  const message = await ContactMessage.findByIdAndUpdate(readId(req.params.id), { status });
  if (!message) throw new ApiError(404, "Message not found.");
  await logAction(req, `Marked help message as ${status}`, message.userId);
  res.status(200).json({ success: true });
});

// --- Users -----------------------------------------------------------------

const PLANS = ["free", "pro"];

// POST, so that a searched name or email never ends up in a URL or an access log.
export const searchUsers = asyncHandler(async (req, res) => {
  const { search, plan, page } = req.body;
  const filter = PLANS.includes(plan) ? { plan } : {};
  if (typeof search === "string" && search.trim()) {
    const text = search.trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = { $regex: text, $options: "i" };
    filter.$or = [{ name: match }, { email: match }, { username: match }];
  }

  const result = await paginate(
    User.find(filter).select(
      "name username email profilePicture avatarSeed plan isActive occupation city currentStreak totalCompletedSessions lastLogin createdAt"
    ),
    page
  );
  result.items = result.items.map((user) => ({ ...user, email: maskEmail(user.email) }));
  res.status(200).json({ success: true, ...result });
});

/** Full details, including decrypted contact fields. Opening them is always logged. */
export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(readId(req.params.id));
  if (!user) throw new ApiError(404, "User not found.");
  await logAction(req, "Viewed user details", user._id);

  const { _id, profilePicture, avatarSeed, plan, isActive, currentStreak, totalCompletedSessions, lastLogin, createdAt } = user;
  res.status(200).json({
    success: true,
    user: {
      ...privateProfile(user),
      _id, profilePicture, avatarSeed, plan, isActive, currentStreak, totalCompletedSessions, lastLogin, createdAt,
      isAdmin: isAdminEmail(user.email),
    },
  });
});

export const updateUser = asyncHandler(async (req, res) => {
  const { plan, isActive, resetBirthDate } = req.body;
  const user = await User.findById(readId(req.params.id));
  if (!user) throw new ApiError(404, "User not found.");

  if (PLANS.includes(plan) && plan !== user.plan) {
    user.plan = plan;
    await logAction(req, `Changed plan to ${plan}`, user._id);
  }
  if (typeof isActive === "boolean" && isActive !== user.isActive) {
    if (isAdminEmail(user.email)) throw new ApiError(400, "An admin account can't be disabled here.");
    user.isActive = isActive;
    await logAction(req, isActive ? "Enabled account" : "Disabled account", user._id);
  }
  if (resetBirthDate === true && user.birthDateEncrypted) {
    user.birthDateEncrypted = ""; // the app asks for it again
    await logAction(req, "Reset birth date", user._id);
  }
  await user.save();
  res.status(200).json({ success: true });
});

// --- Reviews ---------------------------------------------------------------

export const listReviews = asyncHandler(async (req, res) => {
  const { approved, page } = req.query;
  const query = AppReview.find({ isApproved: approved === "true" })
    .select("rating comment isApproved createdAt updatedAt userId")
    .populate("userId", "name username profilePicture avatarSeed");
  res.status(200).json({ success: true, ...(await paginate(query, page)) });
});

export const updateReview = asyncHandler(async (req, res) => {
  const { isApproved, updatedAt } = req.body;
  if (typeof isApproved !== "boolean") throw new ApiError(400, "Choose whether to show this review.");
  const seenAt = new Date(typeof updatedAt === "string" ? updatedAt : NaN);
  if (Number.isNaN(seenAt.getTime())) throw new ApiError(400, "Reload the page and try again.");

  // Only the exact version the admin read can be published, so an edit in between never slips through.
  const review = await AppReview.findOneAndUpdate({ _id: readId(req.params.id), updatedAt: seenAt }, { isApproved });
  if (!review) throw new ApiError(409, "This review was changed or deleted. Reload the page and read it again.");
  await logAction(req, isApproved ? "Published review" : "Hid review", review.userId);
  res.status(200).json({ success: true });
});

// --- Activity log ----------------------------------------------------------

export const listAdminLogs = asyncHandler(async (req, res) => {
  const query = AdminLog.find().select("-__v").populate("targetUser", "username");
  res.status(200).json({ success: true, ...(await paginate(query, req.query.page)) });
});
