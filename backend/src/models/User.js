import crypto from "node:crypto";
import mongoose from "mongoose";
import {
  FEEDBACK_LANGUAGES,
  GOALS,
  OCCUPATIONS,
  STATES,
} from "../constants/profileOptions.js";

const selfScore = { type: Number, min: 1, max: 10 };

const userSchema = new mongoose.Schema(
  {
    // Only set for people who have signed in with Google.
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },

    // Only set for people who use a password. Never loaded unless a query asks for it.
    passwordHash: {
      type: String,
      select: false,
    },

    // Raised when the password changes, which signs out every older session.
    tokenVersion: {
      type: Number,
      default: 0,
    },

    username: {
      type: String,
      unique: true,
      sparse: true,
    },

    // Draws the generated avatar for people without a Google photo.
    avatarSeed: {
      type: String,
      default: () => crypto.randomBytes(8).toString("hex"),
    },

    // Encrypted at rest (utils/crypto.js). Never store plain text here.
    phoneEncrypted: { type: String, default: "" },
    altEmailEncrypted: { type: String, default: "" },
    birthDateEncrypted: { type: String, default: "" },

    state: { type: String, enum: STATES },
    city: { type: String, trim: true, maxlength: 60 },
    occupation: { type: String, enum: OCCUPATIONS },
    goal: { type: String, enum: GOALS },
    // Feedback is also written in this language. "en" means English only.
    feedbackLanguage: { type: String, enum: ["en", ...Object.keys(FEEDBACK_LANGUAGES)], default: "en" },
    selfUnderstanding: selfScore,
    selfSpeaking: selfScore,
    selfConfidence: selfScore,

    // Set by an admin until payments exist. It does not change any limits yet.
    plan: {
      type: String,
      enum: ["free", "pro"],
      default: "free",
    },

    // Set once every onboarding question has been answered.
    onboardedAt: {
      type: Date,
      default: null,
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