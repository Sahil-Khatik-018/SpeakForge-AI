import nodemailer from "nodemailer";
import ApiError from "../utils/ApiError.js";
import { isProduction } from "../config/env.js";

let transport;

export const sendMail = async ({ to, subject, text }) => {
  if (!process.env.SMTP_URL) {
    // validateEnv() refuses to start a production server without SMTP_URL.
    if (isProduction()) throw new ApiError(503, "Email is not available right now.");
    console.log(`✉️ [development only] ${subject} → ${to}\n${text}`);
    return;
  }
  transport ??= nodemailer.createTransport(process.env.SMTP_URL);
  try {
    await transport.sendMail({ from: process.env.MAIL_FROM, to, subject, text });
  } catch (err) {
    console.error("❌ Email could not be sent:", err.message);
    throw new ApiError(503, "We couldn't send the email. Please try again in a minute.");
  }
};
