import mongoose from "mongoose";

const appReviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    roleLabel: {
      type: String,
      trim: true,
      maxlength: 60,
      default: "Learner",
    },

    comment: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 300,
    },

    // Always false on user creation/edit so unmoderated text never auto-publishes
    // onto the public landing page.
    isApproved: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

appReviewSchema.index({ isApproved: 1, createdAt: -1 });

const AppReview = mongoose.model("AppReview", appReviewSchema);

export default AppReview;
