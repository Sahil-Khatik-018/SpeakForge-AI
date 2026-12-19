import ApiError from "./ApiError.js";
import { GOALS, OCCUPATIONS, STATES } from "../constants/profileOptions.js";
import { RESERVED, USERNAME_REGEX } from "./username.js";

// Each reader returns a clean value or throws an error that names the form field.

const MIN_PASSWORD = 10;
export const MAX_PASSWORD = 128;

const fail = (field, message) => {
  throw new ApiError(400, message, field);
};

const readText = (value, field, min, max, message) => {
  const text = typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
  if (text.length < min || text.length > max || /[<>\p{Cc}]/u.test(text)) fail(field, message);
  return text;
};

export const readName = (value) =>
  readText(value, "name", 2, 60, "Enter your name (2 to 60 letters).");

export const readEmail = (value, field = "email") => {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (email.length > 150 || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) {
    fail(field, "Enter a valid email address.");
  }
  return email;
};

export const readNewPassword = (value, field = "password") => {
  if (typeof value !== "string" || value.length < MIN_PASSWORD) {
    fail(field, `Use at least ${MIN_PASSWORD} characters.`);
  }
  if (value.length > MAX_PASSWORD) fail(field, `Use at most ${MAX_PASSWORD} characters.`);
  if (/^(.)\1*$|^(password|qwerty|1234|abcd|speakforge)/i.test(value)) {
    fail(field, "That password is too easy to guess.");
  }
  return value;
};

/** Indian mobile number, saved as +91XXXXXXXXXX. Empty means the user chose not to share it. */
export const readPhone = (value) => {
  if (value === "") return "";
  const match = typeof value === "string" && value.replace(/[\s-]/g, "").match(/^(?:\+?91|0)?([6-9]\d{9})$/);
  if (!match) fail("phone", "Enter a valid 10-digit mobile number.");
  return `+91${match[1]}`;
};

export const readUsername = (value) => {
  const username = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (!USERNAME_REGEX.test(username)) {
    fail("username", "Use 3 to 20 letters, numbers or _, starting with a letter.");
  }
  if (RESERVED.test(username)) fail("username", "This username is not available.");
  return username;
};

const CHOICES = { state: STATES, occupation: OCCUPATIONS, goal: GOALS };

/** One welcome-question answer: a listed choice, a 1 to 10 self-rating, or the city name. */
export const readAnswer = (field, value) => {
  if (field === "city") return readText(value, field, 2, 60, "Enter your city.");
  const valid = CHOICES[field]
    ? CHOICES[field].includes(value)
    : Number.isInteger(value) && value >= 1 && value <= 10;
  if (!valid) fail(field, "Choose one of the options.");
  return value;
};
