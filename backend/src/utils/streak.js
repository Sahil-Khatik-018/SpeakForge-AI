const IST_DATE_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * Returns YYYY-MM-DD in Indian Standard Time (Asia/Kolkata).
 */
export const getIstDateKey = (date = new Date()) => {
  return IST_DATE_FORMATTER.format(date);
};

/**
 * Returns the previous calendar YYYY-MM-DD key given a YYYY-MM-DD key.
 */
export const getPreviousDateKey = (dateKey) => {
  const [y, m, d] = dateKey.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d - 1));
  return utc.toISOString().slice(0, 10);
};

/**
 * Computes the next streak state for a user completing a practice today (IST).
 * Counts 1+ practice per IST calendar day; misses reset to 1.
 */
export const computeNextStreak = (user, now = new Date()) => {
  const todayKey = getIstDateKey(now);
  const yesterdayKey = getPreviousDateKey(todayKey);
  const prevKey = user.lastPracticeDayKey || null;
  const prevStreak = Number(user.currentStreak) || 0;
  const prevLongest = Number(user.longestStreak) || 0;

  let nextStreak;
  if (prevKey === todayKey) {
    nextStreak = Math.max(1, prevStreak);
  } else if (prevKey === yesterdayKey) {
    nextStreak = prevStreak + 1;
  } else {
    nextStreak = 1;
  }

  return {
    currentStreak: nextStreak,
    longestStreak: Math.max(prevLongest, nextStreak),
    lastPracticeDayKey: todayKey,
  };
};
