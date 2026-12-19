import mongoose from "mongoose";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { hashPassword, verifyPassword } from "../utils/crypto.js";
import { MAX_PASSWORD, readEmail, readName, readNewPassword } from "../utils/accountFields.js";
import { consumeEmailCode, sendEmailCode } from "../services/emailCode.service.js";
import generateToken from "../utils/generateToken.js";
import { verifyGoogleToken } from "../services/googleAuth.service.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { CURRENT_TERMS_VERSION, needsConsent, sanitizeUser } from "../constants/legal.js";

const EMAIL_TAKEN = "This email is already used. Sign in instead.";

const sendSession = (res, user) =>
  res.status(200).json({
    success: true,
    message: "Login successful.",
    token: generateToken(user),
    user: sanitizeUser(user),
  });

export const googleLogin = asyncHandler(async (req, res) => {
  const { idToken, isAdult, acceptTerms } = req.body;

  if (!idToken || typeof idToken !== "string") {
    return res.status(400).json({
      success: false,
      message: "Google ID Token is required.",
    });
  }

  const googleUser = await verifyGoogleToken(idToken);

  if (!googleUser.emailVerified) {
    return res.status(401).json({
      success: false,
      message: "Google email is not verified.",
    });
  }

  const normalizedEmail = googleUser.email.toLowerCase().trim();

  let user = await User.findOne({
    $or: [{ googleId: googleUser.googleId }, { email: normalizedEmail }],
  });

  if (!user) {
    user = await User.create({
      googleId: googleUser.googleId,
      name: googleUser.name,
      email: normalizedEmail,
      profilePicture: googleUser.profilePicture || "",
      ...(isAdult === true && acceptTerms === true
        ? {
            isAdultConfirmed: true,
            termsAcceptedVersion: CURRENT_TERMS_VERSION,
            privacyAcceptedAt: new Date(),
          }
        : {}),
    });
  } else {
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been disabled. Please contact support.",
      });
    }

    user.googleId = googleUser.googleId;
    // Empty means the user chose one of our characters, so it is left alone.
    if (user.profilePicture) user.profilePicture = googleUser.profilePicture || user.profilePicture;
    user.lastLogin = new Date();
    user.loginCount = (user.loginCount || 0) + 1;

    if (
      isAdult === true &&
      acceptTerms === true &&
      needsConsent(user)
    ) {
      user.isAdultConfirmed = true;
      user.termsAcceptedVersion = CURRENT_TERMS_VERSION;
      user.privacyAcceptedAt = new Date();
    }

    await user.save();
  }

  sendSession(res, user);
});

/** Step 1 of sign-up: checks the details and emails a code. No account exists yet. */
export const requestSignup = asyncHandler(async (req, res) => {
  const name = readName(req.body.name);
  const email = readEmail(req.body.email);
  const password = readNewPassword(req.body.password);

  if (await User.exists({ email })) {
    throw new ApiError(409, EMAIL_TAKEN, "email");
  }

  const passwordHash = await hashPassword(password);
  const requestId = await sendEmailCode({ purpose: "signup", email, name, passwordHash });
  res.status(200).json({ success: true, requestId });
});

/** Step 2 of sign-up: the right code proves the email address, so the account is created. */
export const verifySignup = asyncHandler(async (req, res) => {
  const { email, name, passwordHash } = await consumeEmailCode({
    purpose: "signup",
    requestId: req.body.requestId,
    code: req.body.code,
  });

  let user;
  try {
    user = await User.create({ email, name, passwordHash });
  } catch (err) {
    if (err.code === 11000) throw new ApiError(409, EMAIL_TAKEN, "email");
    throw err;
  }
  sendSession(res, user);
});

export const passwordLogin = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;
  if (typeof identifier !== "string" || typeof password !== "string" || password.length > MAX_PASSWORD) {
    throw new ApiError(400, "Enter your email or username, and your password.");
  }

  const value = identifier.trim().toLowerCase();
  const user = await User.findOne(value.includes("@") ? { email: value } : { username: value }).select(
    "+passwordHash"
  );

  // One message for every failure, so nobody can find out which accounts exist.
  if (!(await verifyPassword(password, user?.passwordHash))) {
    throw new ApiError(401, "Wrong email, username or password.");
  }
  if (!user.isActive) {
    throw new ApiError(403, "Your account has been disabled. Please contact support.");
  }

  user.lastLogin = new Date();
  user.loginCount += 1;
  await user.save();
  sendSession(res, user);
});

export const requestPasswordReset = asyncHandler(async (req, res) => {
  const email = readEmail(req.body.email);
  // An unknown address gets the same reply with an id that never works.
  const requestId = (await User.exists({ email, isActive: true }))
    ? await sendEmailCode({ purpose: "reset", email })
    : new mongoose.Types.ObjectId().toString();
  res.status(200).json({ success: true, requestId });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const password = readNewPassword(req.body.password);
  const { email } = await consumeEmailCode({
    purpose: "reset",
    requestId: req.body.requestId,
    code: req.body.code,
  });

  const passwordHash = await hashPassword(password);
  const user = await User.findOneAndUpdate(
    { email, isActive: true },
    { $set: { passwordHash }, $inc: { tokenVersion: 1 } },
    { returnDocument: "after" }
  );
  if (!user) throw new ApiError(400, "That account is no longer available.");
  sendSession(res, user);
});
