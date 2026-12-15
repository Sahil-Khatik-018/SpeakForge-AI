import { getNextUnlockInfo, getUnlockedLevels } from "../utils/progression.js";

export const CURRENT_TERMS_VERSION = "1.0";

export const TERMS_AND_PRIVACY = {
  version: CURRENT_TERMS_VERSION,
  effectiveDate: "2026-12-07",
  minimumAge: 18,
  dataStored: [
    "Google profile name, email address, and avatar URL for account authentication.",
    "Practice prompts, spoken answer transcripts, and AI evaluation scores/feedback.",
    "Support messages you submit via the Help page.",
  ],
  dataNotStored: [
    "Raw voice/audio recordings are processed in server memory for transcription and immediately discarded—never stored on disk or cloud storage.",
  ],
  thirdPartyProcessors: [
    "Groq (Whisper speech-to-text transcription of uploaded audio).",
    "Google Gemini (evaluation of your transcript text).",
  ],
  userRights: [
    "Download a full JSON copy of your stored data at any time.",
    "Permanently delete your account and all associated practice sessions at any time.",
  ],
};

/**
 * Returns only safe, public-facing user fields for API responses.
 */
export const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  profilePicture: user.profilePicture,
  isAdultConfirmed: Boolean(user.isAdultConfirmed),
  termsAcceptedVersion: user.termsAcceptedVersion || null,
  privacyAcceptedAt: user.privacyAcceptedAt || null,
  speakingLevel: user.speakingLevel || "beginner",
  currentStreak: Number(user.currentStreak) || 0,
  longestStreak: Number(user.longestStreak) || 0,
  lastPracticeDayKey: user.lastPracticeDayKey || null,
  totalCompletedSessions: Number(user.totalCompletedSessions) || 0,
  unlockedLevels: getUnlockedLevels(user),
  nextUnlock: getNextUnlockInfo(user),
  createdAt: user.createdAt,
});
