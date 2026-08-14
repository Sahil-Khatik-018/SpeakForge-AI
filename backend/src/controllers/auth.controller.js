import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import { verifyGoogleToken } from "../services/googleAuth.service.js";
import asyncHandler from "../middleware/asyncHandler.js";

export const googleLogin = asyncHandler(async (req, res) => {
  const { idToken } = req.body;

  if (!idToken) {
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

  let user = await User.findOne({ googleId: googleUser.googleId });

  if (!user) {
    user = await User.create({
      googleId: googleUser.googleId,
      name: googleUser.name,
      email: googleUser.email,
      profilePicture: googleUser.profilePicture,
    });
  } else {
    user.lastLogin = new Date();
    await user.save();
  }

  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    message: "Login successful.",
    token,
    user,
  });
});