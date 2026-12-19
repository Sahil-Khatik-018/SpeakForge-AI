import ApiError from "./ApiError.js";
import { getIstDateKey } from "./streak.js";

// Birth dates are "YYYY-MM-DD" strings, so they compare correctly as plain text.
const ADULT_AGE = 18;
const MAX_AGE = 100;

const isLeapYear = (year) => new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1;

export const ageOn = (birthDate, today = getIstDateKey()) =>
  Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4)) - (today.slice(5) < birthDate.slice(5) ? 1 : 0);

/** The day an under-18 person turns 18, or null for an adult. */
export const adultFrom = (birthDate) => {
  if (ageOn(birthDate) >= ADULT_AGE) return null;
  const year = Number(birthDate.slice(0, 4)) + ADULT_AGE;
  const day = birthDate.slice(5);
  return `${year}-${day === "02-29" && !isLeapYear(year) ? "03-01" : day}`;
};

/** People born on 29 February get their wish on the 28th in other years. */
export const isBirthday = (birthDate, today = getIstDateKey()) => {
  const day = birthDate.slice(5);
  return day === today.slice(5) || (day === "02-29" && today.endsWith("02-28") && !isLeapYear(Number(today.slice(0, 4))));
};

export const readBirthDate = (value) => {
  const date = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : null;
  const isReal = date && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
  if (!isReal || value > getIstDateKey() || ageOn(value) > MAX_AGE) {
    throw new ApiError(400, "Enter your real date of birth.", "birthDate");
  }
  return value;
};
