import asyncHandler from "../middleware/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import AppReview from "../models/AppReview.js";
import PracticeSession from "../models/PracticeSession.js";

const MIN_SESSIONS_FOR_REVIEW = 2;

const getCompletedCount = async (user) => {
  const cached = Number(user.totalCompletedSessions) || 0;
  if (cached >= MIN_SESSIONS_FOR_REVIEW) return cached;
  return PracticeSession.countDocuments({ userId: user._id });
};

export const getPublicReviews = asyncHandler(async (_req, res) => {
  const reviews = await AppReview.find({ isApproved: true })
    .populate("userId", "name profilePicture")
    .select("rating roleLabel comment createdAt userId")
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();

  // Only expose safe public fields (never email, googleId, or internal IDs)
  const sanitized = reviews
    .filter((r) => r.userId)
    .map((r) => ({
      _id: r._id,
      rating: r.rating,
      roleLabel: r.roleLabel || "Learner",
      comment: r.comment,
      authorName: r.userId.name,
      authorPicture: r.userId.profilePicture || "",
      createdAt: r.createdAt,
    }));

  res.status(200).json({
    success: true,
    reviews: sanitized,
  });
});

export const getMyReview = asyncHandler(async (req, res) => {
  const [review, completedCount] = await Promise.all([
    AppReview.findOne({ userId: req.user._id }).select("-__v").lean(),
    getCompletedCount(req.user),
  ]);

  res.status(200).json({
    success: true,
    eligible: completedCount >= MIN_SESSIONS_FOR_REVIEW,
    minSessionsRequired: MIN_SESSIONS_FOR_REVIEW,
    completedSessions: completedCount,
    review: review || null,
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

  const { rating, roleLabel, comment } = req.body;
  const parsedRating = Number(rating);

  if (
    !Number.isInteger(parsedRating) ||
    parsedRating < 1 ||
    parsedRating > 5
  ) {
    throw new ApiError(400, "Rating must be a whole number between 1 and 5.");
  }

  if (typeof comment !== "string" || comment.trim().length < 10) {
    throw new ApiError(
      400,
      "Please write a genuine review of at least 10 characters."
    );
  }

  const cleanComment = comment.trim().slice(0, 300);
  const cleanRole =
    typeof roleLabel === "string" && roleLabel.trim()
      ? roleLabel.trim().slice(0, 60)
      : "Learner";

  // Always reset isApproved to false on create/edit so edited reviews require
  // fresh approval before appearing on the public landing page.
  const review = await AppReview.findOneAndUpdate(
    { userId: req.user._id },
    {
      userId: req.user._id,
      rating: parsedRating,
      roleLabel: cleanRole,
      comment: cleanComment,
      isApproved: false,
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  )
    .select("-__v")
    .lean();

  res.status(200).json({
    success: true,
    message:
      "Thank you! Your review has been saved and queued for approval before appearing on the homepage.",
    review,
  });
});

export const deleteMyReview = asyncHandler(async (req, res) => {
  await AppReview.deleteOne({ userId: req.user._id });

  res.status(200).json({
    success: true,
    message: "Your review has been deleted.",
  });
});
