import { isAdminEmail } from "../utils/admin.js";
import { adultFrom, isBirthday } from "../utils/birthDate.js";
import { getBirthDate } from "../utils/privateProfile.js";
import { getNextUnlockInfo, getUnlockedLevels } from "../utils/progression.js";

export const CURRENT_TERMS_VERSION = "1.2";

export const TERMS_AND_PRIVACY = {
  version: CURRENT_TERMS_VERSION,
  effectiveDate: "2026-12-19",
  minimumAge: 18,
  dataStored: [
    "Your name, email address, and (for Google sign-in) photo, to run your account. Passwords are stored only as one-way hashes.",
    "Your date of birth, encrypted, to check that you are 18 or older and to wish you on your birthday.",
    "Your answers to the welcome questions: state, city, what you do, your goal, and how you rate your own English, to personalise practice.",
    "Your phone number and extra email, only if you choose to add them. Both are encrypted in our database.",
    "Practice prompts, spoken answer transcripts, and AI evaluation scores/feedback.",
    "Your review, if you write one. If we publish it, it shows your first name, the first letter of your last name, what you do and your character.",
    "Support messages you submit via the Help page. Our support team can read these.",
  ],
  dataNotStored: [
    "Raw voice/audio recordings are processed in server memory for transcription and immediately discarded—never stored on disk or cloud storage.",
  ],
  thirdPartyProcessors: [
    "Our email provider (sends sign-up and password reset codes to your email address).",
    "Groq (Whisper speech-to-text transcription of uploaded audio).",
    "Google Gemini (evaluation of your transcript text).",
  ],
  userRights: [
    "See and correct your details at any time on your Profile page. To correct your date of birth, write to us from Help.",
    "Download a full JSON copy of your stored data at any time.",
    "Permanently delete your account and all associated practice sessions at any time.",
  ],
};

/** True until the user is confirmed 18+ and has accepted the current version of the terms. */
export const needsConsent = (user) =>
  !user.isAdultConfirmed ||
  !user.privacyAcceptedAt ||
  user.termsAcceptedVersion !== CURRENT_TERMS_VERSION;

/**
 * Returns only safe, public-facing user fields for API responses.
 */
export const sanitizeUser = (user) => {
  const birthDate = getBirthDate(user);
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    username: user.username || null,
    profilePicture: user.profilePicture,
    avatarSeed: user.avatarSeed,
    needsConsent: needsConsent(user),
    plan: user.plan,
    isAdmin: isAdminEmail(user.email),
    onboardedAt: user.onboardedAt || null,
    // The date itself is only sent with the private profile.
    hasBirthDate: Boolean(birthDate),
    adultFrom: birthDate ? adultFrom(birthDate) : null,
    isBirthday: Boolean(birthDate) && isBirthday(birthDate),
    isAdultConfirmed: Boolean(user.isAdultConfirmed),
    termsAcceptedVersion: user.termsAcceptedVersion || null,
    privacyAcceptedAt: user.privacyAcceptedAt || null,
    speakingLevel: user.speakingLevel || "beginner",
    feedbackLanguage: user.feedbackLanguage || "en",
    currentStreak: Number(user.currentStreak) || 0,
    longestStreak: Number(user.longestStreak) || 0,
    lastPracticeDayKey: user.lastPracticeDayKey || null,
    totalCompletedSessions: Number(user.totalCompletedSessions) || 0,
    unlockedLevels: getUnlockedLevels(user),
    nextUnlock: getNextUnlockInfo(user),
    createdAt: user.createdAt,
  };
};
