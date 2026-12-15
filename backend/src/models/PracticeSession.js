import mongoose from "mongoose";

const evaluationSchema = new mongoose.Schema(
  {
    overallScore: { type: Number, required: true, min: 0, max: 100 },
    clarity: { type: Number, required: true, min: 0, max: 100 },
    grammar: { type: Number, required: true, min: 0, max: 100 },
    vocabulary: { type: Number, required: true, min: 0, max: 100 },
    fluency: { type: Number, required: true, min: 0, max: 100 },
    confidence: { type: Number, min: 0, max: 100, default: 0 },
    fillerWordCount: { type: Number, required: true, default: 0 },
    fillerWords: { type: [String], default: [] },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    suggestions: { type: [String], default: [] },
    summary: { type: String, required: true },
  },
  { _id: false }
);

const speechMetricsSchema = new mongoose.Schema(
  {
    wordsPerMinute: { type: Number, default: 0 },
    wordCount: { type: Number, default: 0 },
    spokenDurationSeconds: { type: Number, default: 0 },
    pauseCount: { type: Number, default: 0 },
    longestPauseSeconds: { type: Number, default: 0 },
    paceFeedback: { type: String, default: "" },
  },
  { _id: false }
);

const practiceSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard", "roleplay"],
      default: "easy",
    },

    prompt: {
      type: String,
      required: true,
      trim: true,
    },

    transcript: {
      type: String,
      required: true,
      trim: true,
    },

    evaluation: {
      type: evaluationSchema,
      required: true,
    },

    speechMetrics: {
      type: speechMetricsSchema,
      default: () => ({}),
    },

    durationSeconds: {
      type: Number,
      default: null,
    },

    feedbackUseful: {
      type: Boolean,
      default: null,
    },

    feedbackReason: {
      type: String,
      enum: ["transcript_error", "unfair_score", "generic_tips", null],
      default: null,
    },

    feedbackRatedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

practiceSessionSchema.index({ userId: 1, createdAt: -1 });

const PracticeSession = mongoose.model("PracticeSession", practiceSessionSchema);

export default PracticeSession;
