import mongoose from "mongoose";

const modelUsageLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PracticeSession",
      default: null,
    },

    stage: {
      type: String,
      enum: ["stt", "evaluation"],
      required: true,
    },

    provider: {
      type: String,
      required: true,
      trim: true,
    },

    model: {
      type: String,
      required: true,
      trim: true,
    },

    promptTokens: { type: Number, default: 0 },
    outputTokens: { type: Number, default: 0 },
    totalTokens: { type: Number, default: 0 },
    audioSeconds: { type: Number, default: 0 },
    latencyMs: { type: Number, default: 0 },

    status: {
      type: String,
      enum: ["success", "error"],
      default: "success",
    },
  },
  {
    timestamps: true,
  }
);

modelUsageLogSchema.index({ provider: 1, model: 1, createdAt: -1 });

const ModelUsageLog = mongoose.model("ModelUsageLog", modelUsageLogSchema);

export default ModelUsageLog;
