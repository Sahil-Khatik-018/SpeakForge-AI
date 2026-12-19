import mongoose from "mongoose";
import EmailCode from "../models/EmailCode.js";
import ApiError from "../utils/ApiError.js";
import { keyedHash, randomCode } from "../utils/crypto.js";
import { sendMail } from "./mail.service.js";

const TTL_MINUTES = 10;
const MAX_ATTEMPTS = 5;

const SUBJECTS = {
  signup: "Your SpeakForge sign-up code",
  reset: "Your SpeakForge password reset code",
  admin: "Your SpeakForge admin code",
};

/** Emails a code and returns the request id the browser must send back together with it. */
export const sendEmailCode = async ({ purpose, email, name, passwordHash }) => {
  const code = randomCode();
  const _id = new mongoose.Types.ObjectId();
  await EmailCode.create({
    _id,
    purpose,
    email,
    name,
    passwordHash,
    codeHash: keyedHash(`${_id}:${code}`),
    expiresAt: new Date(Date.now() + TTL_MINUTES * 60_000),
  });
  await sendMail({
    to: email,
    subject: SUBJECTS[purpose],
    text: `Your code is ${code}\n\nIt works for ${TTL_MINUTES} minutes. Never share it with anyone.\nIf you did not ask for this, you can ignore this email.`,
  });
  return _id.toString();
};

/** Checks a code and uses it up. Every try is counted before comparing, so guessing stays limited. */
export const consumeEmailCode = async ({ purpose, requestId, code }) => {
  const invalid = new ApiError(400, "That code is wrong or has expired.", "code");
  if (!mongoose.isValidObjectId(requestId) || typeof code !== "string") throw invalid;

  const record = await EmailCode.findOneAndUpdate(
    { _id: String(requestId), purpose, attempts: { $lt: MAX_ATTEMPTS }, expiresAt: { $gt: new Date() } },
    { $inc: { attempts: 1 } }
  );
  if (!record || record.codeHash !== keyedHash(`${record._id}:${code.trim()}`)) throw invalid;

  const used = await EmailCode.findOneAndDelete({ _id: record._id });
  if (!used) throw invalid;
  return used;
};
