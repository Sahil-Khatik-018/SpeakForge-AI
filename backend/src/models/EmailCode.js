import mongoose from "mongoose";

/**
 * A one-time code sent by email. For sign-ups it also holds the details of the account that
 * will be created, so no User exists until the email address is proven.
 */
const emailCodeSchema = new mongoose.Schema({
  purpose: { type: String, enum: ["signup", "reset", "admin"], required: true },
  email: { type: String, required: true, index: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  name: { type: String },
  passwordHash: { type: String },
  // MongoDB deletes the record automatically once this time passes.
  expiresAt: { type: Date, required: true, expires: 0 },
});

export default mongoose.model("EmailCode", emailCodeSchema);
