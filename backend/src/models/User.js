import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    googleId: {
      type: String,
      required: true,
      unique: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    profilePicture: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    isAdultConfirmed: {
      type: Boolean,
      default: false,
    },

    termsAcceptedVersion: {
      type: String,
      default: null,
    },

    privacyAcceptedAt: {
      type: Date,
      default: null,
    },

    speakingLevel: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "beginner",
    },

    currentStreak: {
      type: Number,
      default: 0,
      min: 0,
    },

    longestStreak: {
      type: Number,
      default: 0,
      min: 0,
    },

    lastPracticeDayKey: {
      type: String,
      default: null,
    },

    totalCompletedSessions: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Daily practice quota, reserved atomically before the (slow, paid) AI work starts.
    quotaDay: {
      type: String,
      default: null,
    },

    quotaUsed: {
      type: Number,
      default: 0,
      min: 0,
    },

    lastLogin: {
      type: Date,
      default: Date.now,
    },

    loginCount: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;