// Small per-user settings kept on this device (daily goal, checklist state, phrase bank).
// Nothing secret goes here: only preferences and coaching text the user already sees.

const PREFIX = "speakforge";

const userKey = (user, name) => {
  const id = user?._id || user?.id;
  return id ? `${PREFIX}_${name}_${id}` : null;
};

export const readUserValue = (user, name, fallback) => {
  const key = userKey(user, name);
  if (!key) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
};

export const writeUserValue = (user, name, value) => {
  const key = userKey(user, name);
  if (!key) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: the feature just won't remember.
  }
};

/** Removes everything this file stored for the user (used when the account is deleted). */
export const clearUserValues = (user) => {
  const id = user?._id || user?.id;
  if (!id) return;
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(`${PREFIX}_`) && k.endsWith(`_${id}`))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }
};

const MAX_PHRASES = 40;

/** Keeps the "Say it better" lines from a result so the dashboard can show them later. */
export const rememberPhrases = (user, session) => {
  const lines = session?.evaluation?.suggestions;
  if (!Array.isArray(lines) || lines.length === 0) return;
  const existing = readUserValue(user, "phrases", []);
  const seen = new Set(existing.map((p) => p.text));
  const added = lines
    .map((t) => String(t || "").trim().slice(0, 300))
    .filter((t) => t && !seen.has(t))
    .map((text) => ({ text, prompt: String(session.prompt || "").slice(0, 200), at: session.createdAt || new Date().toISOString() }));
  if (added.length === 0) return;
  writeUserValue(user, "phrases", [...added, ...existing].slice(0, MAX_PHRASES));
};

/** Guides is public, so this flag is not per user. */
export const GUIDE_READ_KEY = "speakforge_read_guide";
