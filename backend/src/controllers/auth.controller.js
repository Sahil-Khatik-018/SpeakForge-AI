import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import { verifyGoogleToken } from "../services/googleAuth.service.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { CURRENT_TERMS_VERSION, sanitizeUser } from "../constants/legal.js";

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
    user.name = googleUser.name || user.name;
    user.profilePicture = googleUser.profilePicture || user.profilePicture;
    user.lastLogin = new Date();
    user.loginCount = (user.loginCount || 0) + 1;

    if (
      isAdult === true &&
      acceptTerms === true &&
      (!user.isAdultConfirmed || !user.privacyAcceptedAt)
    ) {
      user.isAdultConfirmed = true;
      user.termsAcceptedVersion = CURRENT_TERMS_VERSION;
      user.privacyAcceptedAt = new Date();
    }

    await user.save();
  }

  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    message: "Login successful.",
    token,
    user: sanitizeUser(user),
  });
});