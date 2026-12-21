import asyncHandler from "../middleware/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import User from "../models/User.js";
import PracticeSession from "../models/PracticeSession.js";
import ContactMessage from "../models/ContactMessage.js";
import ModelUsageLog from "../models/ModelUsageLog.js";
import AppReview from "../models/AppReview.js";
import {
  CURRENT_TERMS_VERSION,
  TERMS_AND_PRIVACY,
  sanitizeUser,
} from "../constants/legal.js";
import { SPEAKING_LEVELS } from "../utils/progression.js";
import {
  MAX_PASSWORD,
  readAnswer,
  readEmail,
  readName,
  readNewPassword,
  readPhone,
  readUsername,
} from "../utils/accountFields.js";
import { encryptField, hashPassword, verifyPassword } from "../utils/crypto.js";
import { readBirthDate } from "../utils/birthDate.js";
import { privateProfile } from "../utils/privateProfile.js";
import { generateUsername } from "../utils/username.js";
import { FEEDBACK_LANGUAGES } from "../constants/profileOptions.js";
import generateToken from "../utils/generateToken.js";

const USERNAME_TAKEN = "This username is already used. Try another one.";

export const getTermsAndPrivacy = (req, res) => {
  res.status(200).json({
    success: true,
    terms: TERMS_AND_PRIVACY,
  });
};

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: sanitizeUser(req.user),
  });
});

export const acceptConsent = asyncHandler(async (req, res) => {
  const { isAdult, acceptTerms, speakingLevel } = req.body;

  if (isAdult !== true || acceptTerms !== true) {
    throw new ApiError(
      400,
      "You must confirm you are 18+ and accept the Terms & Privacy Policy."
    );
  }

  const resolvedLevel =
    speakingLevel === undefined
      ? req.user.speakingLevel || "beginner"
      : speakingLevel;

  if (
    typeof resolvedLevel !== "string" ||
    !SPEAKING_LEVELS.includes(resolvedLevel)
  ) {
    throw new ApiError(400, "Invalid speaking level selected.");
  }

  req.user.isAdultConfirmed = true;
  req.user.termsAcceptedVersion = CURRENT_TERMS_VERSION;
  req.user.privacyAcceptedAt = new Date();
  req.user.speakingLevel = resolvedLevel;
  await req.user.save();

  res.status(200).json({
    success: true,
    message: "Consent recorded.",
    user: sanitizeUser(req.user),
  });
});

/** Saved once. The filter keeps a second save out, even when two arrive at the same moment. */
export const saveBirthDate = asyncHandler(async (req, res) => {
  const birthDate = readBirthDate(req.body.birthDate);
  const { _id } = req.user;
  const user = await User.findOneAndUpdate(
    { _id, birthDateEncrypted: { $in: ["", null] } },
    { $set: { birthDateEncrypted: encryptField(birthDate, `${_id}:birthDate`) } },
    { returnDocument: "after" }
  );
  if (!user) {
    throw new ApiError(409, "Your date of birth is already saved and can't be changed.", "birthDate");
  }
  res.status(200).json({ success: true, user: sanitizeUser(user) });
});

export const getMyProfile = asyncHandler(async (req, res) => {
  const hasPassword = Boolean(await User.exists({ _id: req.user._id, passwordHash: { $exists: true } }));
  res.status(200).json({ success: true, profile: { ...privateProfile(req.user), hasPassword } });
});

const REQUIRED_ANSWERS = [
  "state",
  "city",
  "occupation",
  "goal",
  "selfUnderstanding",
  "selfSpeaking",
  "selfConfidence",
];

/** Saves the fields that were sent. Used by the welcome questions and the Profile page. */
export const updateMyProfile = asyncHandler(async (req, res) => {
  const { user, body } = req;

  // The sign-in email is deliberately not in this list: it cannot be changed here.
  if (body.name !== undefined) user.name = readName(body.name);
  if (body.phone !== undefined) {
    user.phoneEncrypted = encryptField(readPhone(body.phone), `${user._id}:phone`);
  }
  if (body.altEmail !== undefined) {
    const altEmail = body.altEmail === "" ? "" : readEmail(body.altEmail, "altEmail");
    user.altEmailEncrypted = encryptField(altEmail, `${user._id}:altEmail`);
  }
  for (const field of REQUIRED_ANSWERS) {
    if (body[field] !== undefined) user[field] = readAnswer(field, body[field]);
  }
  if (body.feedbackLanguage !== undefined) {
    if (body.feedbackLanguage !== "en" && !Object.hasOwn(FEEDBACK_LANGUAGES, body.feedbackLanguage)) {
      throw new ApiError(400, "Choose one of the languages.", "feedbackLanguage");
    }
    user.feedbackLanguage = body.feedbackLanguage;
  }
  if (body.avatarSeed !== undefined) {
    if (typeof body.avatarSeed !== "string" || !/^[0-9a-f]{16}$/.test(body.avatarSeed)) {
      throw new ApiError(400, "Choose one of the pictures.", "avatarSeed");
    }
    user.avatarSeed = body.avatarSeed;
    user.profilePicture = "";
  }

  if (!user.onboardedAt && REQUIRED_ANSWERS.every((field) => user[field])) {
    user.onboardedAt = new Date();
  }

  if (body.username !== undefined) {
    const username = readUsername(body.username);
    if (await User.exists({ username, _id: { $ne: user._id } })) {
      throw new ApiError(409, USERNAME_TAKEN, "username");
    }
    user.username = username;
  } else if (!user.username) {
    user.username = await generateUsername(user.name);
  }

  try {
    await user.save();
  } catch (err) {
    // Two people picked the same username at the same moment: the unique index decides.
    if (err.code === 11000) throw new ApiError(409, USERNAME_TAKEN, "username");
    throw err;
  }

  res.status(200).json({ success: true, message: "Saved.", user: sanitizeUser(user) });
});

export const changeMyPassword = asyncHandler(async (req, res) => {
  const { currentPassword } = req.body;
  const password = readNewPassword(req.body.newPassword, "newPassword");
  const user = await User.findById(req.user._id).select("+passwordHash");

  if (
    typeof currentPassword !== "string" ||
    currentPassword.length > MAX_PASSWORD ||
    !(await verifyPassword(currentPassword, user.passwordHash))
  ) {
    throw new ApiError(400, "Your current password is wrong.", "currentPassword");
  }

  user.passwordHash = await hashPassword(password);
  user.tokenVersion += 1; // signs out every other device
  await user.save();
  res.status(200).json({ success: true, message: "Password changed.", token: generateToken(user) });
});

export const exportMyData = asyncHandler(async (req, res) => {
  const findMine = (Model) =>
    Model.find({ userId: req.user._id }).select("-__v -userId").sort({ createdAt: -1 }).lean();
  const [practiceSessions, helpMessages, reviews] = await Promise.all([
    findMine(PracticeSession),
    findMine(ContactMessage),
    findMine(AppReview),
  ]);

  const exportPayload = {
    exportedAt: new Date().toISOString(),
    account: sanitizeUser(req.user),
    profile: privateProfile(req.user),
    practiceSessions,
    helpMessages,
    reviews,
  };

  res.setHeader("Content-Type", "application/json");
  res.setHeader(
    "Content-Disposition",
    'attachment; filename="speakforge-my-data.json"'
  );
  res.status(200).send(JSON.stringify(exportPayload, null, 2));
});

export const deleteMyAccount = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  await Promise.all([
    PracticeSession.deleteMany({ userId }),
    ContactMessage.deleteMany({ userId }),
    // Only the link to the person goes: the numbers are needed to track our AI limits.
    ModelUsageLog.updateMany({ userId }, { $unset: { userId: 1, sessionId: 1 } }),
    AppReview.deleteMany({ userId }),
    User.deleteOne({ _id: userId }),
  ]);

  res.status(200).json({
    success: true,
    message: "Your account and all associated practice data have been permanently deleted.",
  });
});
