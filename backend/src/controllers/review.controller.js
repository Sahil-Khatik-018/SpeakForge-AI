import asyncHandler from "../middleware/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import AppReview from "../models/AppReview.js";
import PracticeSession from "../models/PracticeSession.js";

const MIN_SESSIONS_FOR_REVIEW = 2;
const MIN_COMMENT = 10;
const MAX_COMMENT = 300;

const getCompletedCount = async (user) => {
  const cached = Number(user.totalCompletedSessions) || 0;
  if (cached >= MIN_SESSIONS_FOR_REVIEW) return cached;
  return PracticeSession.countDocuments({ userId: user._id });
};

const ROLE_LABELS = {
  student: "Student",
  fresher: "Fresher",
  working: "Working professional",
  business: "Business owner",
  homemaker: "Homemaker",
};

/** What strangers see of a reviewer: "Asha V.", what they do and their character. Never the full name or photo. */
const publicAuthor = ({ name, occupation, avatarSeed }) => {
  const [first, ...others] = name.trim().split(/\s+/);
  const initial = others.length ? ` ${[...others.at(-1)][0].toUpperCase()}.` : "";
  return { name: first + initial, role: ROLE_LABELS[occupation] || "Learner", avatarSeed };
};

export const getPublicReviews = asyncHandler(async (_req, res) => {
  const reviews = await AppReview.find({ isApproved: true })
    .populate({ path: "userId", select: "name occupation avatarSeed", match: { isActive: true } })
    .select("rating comment userId")
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();

  res.status(200).json({
    success: true,
    reviews: reviews
      .filter((r) => r.userId)
      .map((r) => ({ _id: r._id, rating: r.rating, comment: r.comment, author: publicAuthor(r.userId) })),
  });
});

export const getMyReview = asyncHandler(async (req, res) => {
  const [review, completedCount] = await Promise.all([
    AppReview.findOne({ userId: req.user._id }).select("rating comment isApproved").lean(),
    getCompletedCount(req.user),
  ]);

  res.status(200).json({
    success: true,
    eligible: completedCount >= MIN_SESSIONS_FOR_REVIEW,
    review,
    author: publicAuthor(req.user),
  });
});

export const upsertMyReview = asyncHandler(async (req, res) => {
  const completedCount = await getCompletedCount(req.user);
  if (completedCount < MIN_SESSIONS_FOR_REVIEW) {
    throw new ApiError(
      403,
      `Complete at least ${MIN_SESSIONS_FOR_REVIEW} practice sessions before leaving a review.`
    );
  }

  const { rating, comment } = req.body;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ApiError(400, "Choose 1 to 5 stars.", "rating");
  }
  const text = typeof comment === "string" ? comment.trim() : "";
  if (text.length < MIN_COMMENT || text.length > MAX_COMMENT) {
    throw new ApiError(400, `Write between ${MIN_COMMENT} and ${MAX_COMMENT} characters.`, "comment");
  }

  // Every edit needs a fresh approval before it shows on the landing page again.
  await AppReview.updateOne(
    { userId: req.user._id },
    { rating, comment: text, isApproved: false },
    { upsert: true, runValidators: true }
  );
  res.status(200).json({ success: true });
});

export const deleteMyReview = asyncHandler(async (req, res) => {
  await AppReview.deleteOne({ userId: req.user._id });

  res.status(200).json({
    success: true,
    message: "Your review has been deleted.",
  });
});
