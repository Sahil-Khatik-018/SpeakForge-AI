import asyncHandler from "../middleware/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ContactMessage from "../models/ContactMessage.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const submitContactMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof subject !== "string" ||
    typeof message !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !subject.trim() ||
    !message.trim()
  ) {
    throw new ApiError(
      400,
      "Name, email, subject, and message are all required."
    );
  }

  const trimmedEmail = email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(trimmedEmail)) {
    throw new ApiError(400, "Please provide a valid email address.");
  }

  const contactMessage = await ContactMessage.create({
    userId: req.user?._id || null,
    name: name.trim().slice(0, 100),
    email: trimmedEmail.slice(0, 150),
    subject: subject.trim().slice(0, 150),
    message: message.trim().slice(0, 2000),
  });

  res.status(201).json({
    success: true,
    message: "Your message has been received. We'll get back to you soon.",
    contactMessage,
  });
});
