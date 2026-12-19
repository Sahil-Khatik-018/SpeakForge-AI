// Checks configuration once at startup so a missing or weak setting stops the server
// immediately, instead of failing later in the middle of a user's request.

const PLACEHOLDER = /^(changeme|secret|your[_-]?.*|xxx+|test|password)$/i;

const REQUIRED = [
  "MONGODB_URI",
  "JWT_SECRET",
  "GOOGLE_CLIENT_ID",
  "GROQ_API_KEY",
  "GEMINI_API_KEY",
];

export const isProduction = () => process.env.NODE_ENV === "production";

export function validateEnv() {
  const problems = [];

  for (const key of REQUIRED) {
    if (!String(process.env[key] || "").trim()) problems.push(`${key} is missing.`);
  }

  const secret = String(process.env.JWT_SECRET || "");
  if (secret && (secret.length < 32 || PLACEHOLDER.test(secret))) {
    problems.push(
      "JWT_SECRET is too weak. Use at least 32 random characters, e.g. run: node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\"",
    );
  }

  if (!/^[0-9a-f]{64}$/i.test(String(process.env.DATA_ENCRYPTION_KEY || "").trim())) {
    problems.push(
      "DATA_ENCRYPTION_KEY must be 64 hex characters. Create one with: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\" (keep a safe backup: losing it makes saved phone numbers unreadable).",
    );
  }

  if (isProduction()) {
    for (const key of ["SMTP_URL", "MAIL_FROM"]) {
      if (!String(process.env[key] || "").trim()) problems.push(`${key} is required in production to email sign-up codes.`);
    }
    if (!String(process.env.CLIENT_URL || "").trim()) {
      problems.push("CLIENT_URL is required in production (your frontend URL, used for CORS).");
    } else if (/localhost|127\.0\.0\.1/.test(process.env.CLIENT_URL)) {
      problems.push("CLIENT_URL points at localhost in production.");
    }
    if (!String(process.env.REDIS_URL || "").trim()) {
      console.warn(
        "⚠️ REDIS_URL is not set: rate limits are kept in memory and only work for a single server instance.",
      );
    }
  }

  // Tokens must expire. Fall back to 7 days rather than issuing tokens that live forever.
  if (!String(process.env.JWT_EXPIRES_IN || "").trim()) {
    process.env.JWT_EXPIRES_IN = "7d";
  }

  if (problems.length) {
    console.error("❌ Server configuration problems:\n - " + problems.join("\n - "));
    process.exit(1);
  }
}
