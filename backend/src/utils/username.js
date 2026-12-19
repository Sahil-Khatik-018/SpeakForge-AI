import crypto from "node:crypto";
import User from "../models/User.js";

export const USERNAME_REGEX = /^[a-z][a-z0-9_]{2,19}$/;
// Names that could be used to pretend to be the SpeakForge team.
export const RESERVED = /^(admin|support|help|official|moderator|root|speakforge|bolu)/;

/** "Rahul Sharma" → "rahul48213". The unique index on User is the final guarantee. */
export const generateUsername = async (name) => {
  const first = name.trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g, "").slice(0, 12);
  const base = first.length >= 3 && !RESERVED.test(first) ? first : "speaker";
  for (;;) {
    const username = `${base}${crypto.randomInt(1000, 100_000)}`;
    if (!(await User.exists({ username }))) return username;
  }
};
