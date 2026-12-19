import crypto from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(crypto.scrypt);

// OWASP-recommended scrypt cost (about 32 MB of memory per hash).
const SCRYPT = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

export const hashPassword = async (password) => {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(password.normalize("NFKC"), salt, 32, SCRYPT);
  return `${salt.toString("base64")}.${hash.toString("base64")}`;
};

// Compared against when the account does not exist, so response time does not reveal that.
const DUMMY_HASH = `${"A".repeat(22)}==.${"A".repeat(43)}=`;

export const verifyPassword = async (password, stored) => {
  const [salt, hash] = (stored || DUMMY_HASH).split(".").map((part) => Buffer.from(part, "base64"));
  const candidate = await scrypt(password.normalize("NFKC"), salt, 32, SCRYPT);
  return crypto.timingSafeEqual(candidate, hash) && Boolean(stored);
};

// Separate keys for separate jobs, all derived from the one secret in the environment.
const deriveKey = (purpose) =>
  Buffer.from(
    crypto.hkdfSync("sha256", Buffer.from(process.env.DATA_ENCRYPTION_KEY, "hex"), "", `speakforge:${purpose}`, 32)
  );

/**
 * Encrypts a personal field (AES-256-GCM). `context` ties the value to one user and field,
 * so encrypted text copied onto another record cannot be decrypted there.
 */
export const encryptField = (text, context) => {
  if (!text) return "";
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", deriveKey("fields"), iv);
  cipher.setAAD(Buffer.from(context));
  const body = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64");
};

export const decryptField = (value, context) => {
  if (!value) return "";
  const raw = Buffer.from(value, "base64");
  const decipher = crypto.createDecipheriv("aes-256-gcm", deriveKey("fields"), raw.subarray(0, 12), {
    authTagLength: 16,
  });
  decipher.setAAD(Buffer.from(context));
  decipher.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
};

/** One-way keyed hash for short-lived codes and rate-limit keys. */
export const keyedHash = (text) =>
  crypto.createHmac("sha256", deriveKey("codes")).update(text).digest("hex");

export const randomCode = () => String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
