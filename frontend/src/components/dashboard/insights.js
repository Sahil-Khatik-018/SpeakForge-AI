import { formatDateTime, formatDay } from "../../utils/formatDate";

// Turns the saved practice history into coaching signals for the dashboard.
// Sessions arrive newest first.

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const average = (list) => {
  const vals = list.filter((v) => v !== null);
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
};

const pick = {
  score: (s) => num(s.evaluation?.overallScore),
  clarity: (s) => num(s.evaluation?.clarity),
  fillers: (s) => num(s.evaluation?.fillerWordCount),
  pace: (s) => {
    const w = num(s.speechMetrics?.wordsPerMinute);
    return w && w > 0 ? w : null;
  },
};

export const IDEAL_PACE = [120, 150];

/** Average of the last 5 answers and how it moved against the 5 before. */
export function skillSnapshot(sessions) {
  const recent = sessions.slice(0, 5);
  const before = sessions.slice(5, 10);
  const row = (key) => {
    const now = average(recent.map(pick[key]));
    const prev = average(before.map(pick[key]));
    return { now, delta: now !== null && prev !== null ? now - prev : null };
  };
  return { score: row("score"), clarity: row("clarity"), fillers: row("fillers"), pace: row("pace") };
}

const FOCUS = {
  fillers: {
    title: "Filler words",
    why: (s) => `About ${Math.round(s.fillers.now)} per answer lately.`,
    tip: "When you feel an “um” coming, close your mouth and pause for one beat. Silence sounds sure of itself.",
  },
  paceSlow: {
    title: "Speaking pace",
    why: (s) => `Around ${Math.round(s.pace.now)} words a minute. A little slow.`,
    tip: "Decide your first sentence before you start. Momentum at the start carries the whole answer.",
  },
  paceFast: {
    title: "Speaking pace",
    why: (s) => `Around ${Math.round(s.pace.now)} words a minute. A bit rushed.`,
    tip: "Breathe at every full stop. Aim for 120 to 150 words a minute.",
  },
  clarity: {
    title: "Clarity",
    why: (s) => `Clarity is averaging ${Math.round(s.clarity.now)}.`,
    tip: "Say your main point in the first sentence, then give one example. Don't save the point for the end.",
  },
  structure: {
    title: "Answer structure",
    why: (s) => `Scores sit around ${Math.round(s.score.now)}.`,
    tip: "Try STAR: two lines of Situation and Task, most of your time on Action, end with a Result you can count.",
  },
  levelUp: {
    title: "Push your level",
    why: (s) => `You're averaging ${Math.round(s.score.now)}. Easy is getting easy.`,
    tip: "Pick a harder level today. Growth lives just outside comfortable.",
  },
};

/** The one thing worth working on today, or null if there's no history yet. */
export function todaysFocus(snapshot) {
  if (snapshot.score.now === null) return null;
  let key = "levelUp";
  if (snapshot.fillers.now !== null && snapshot.fillers.now >= 3) key = "fillers";
  else if (snapshot.pace.now !== null && snapshot.pace.now < IDEAL_PACE[0] - 15) key = "paceSlow";
  else if (snapshot.pace.now !== null && snapshot.pace.now > IDEAL_PACE[1] + 15) key = "paceFast";
  else if (snapshot.clarity.now !== null && snapshot.clarity.now < 70) key = "clarity";
  else if (snapshot.score.now < 78) key = "structure";
  const f = FOCUS[key];
  return { key, title: f.title, why: f.why(snapshot), tip: f.tip };
}

/** Last 10 scores, oldest first, for the trend line. */
export function scoreTrend(sessions) {
  return sessions
    .slice(0, 10)
    .filter((s) => pick.score(s) !== null)
    .map((s) => ({
      key: s._id,
      label: formatDay(s.createdAt),
      title: formatDateTime(s.createdAt),
      value: pick.score(s),
      rows: [{ name: "score", value: pick.score(s) }],
    }))
    .reverse();
}

const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/** This week, Monday to Sunday, with how many answers each day had. */
export function thisWeek(sessions, now = new Date()) {
  const counts = new Map();
  for (const s of sessions) {
    const d = new Date(s.createdAt);
    if (!Number.isNaN(d.getTime())) counts.set(dayKey(d), (counts.get(dayKey(d)) || 0) + 1);
  }
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return {
      label: d.toLocaleDateString("en-IN", { weekday: "narrow" }),
      date: d.getDate(),
      title: d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" }),
      count: counts.get(dayKey(d)) || 0,
      isToday: dayKey(d) === dayKey(now),
      isFuture: d > now,
    };
  });
}

/** Badges earned from things the server already tracks. */
export function milestones({ totalSessions, longestStreak, unlocked, sessions }) {
  const best = Math.max(0, ...sessions.map(pick.score).filter((v) => v !== null));
  const cleanAnswer = sessions.some((s) => pick.fillers(s) === 0);
  return [
    { key: "first", name: "First words", note: "Finish your first answer", done: totalSessions >= 1, progress: Math.min(1, totalSessions) },
    { key: "streak3", name: "On fire", note: "Practice 3 days in a row", done: longestStreak >= 3, progress: Math.min(1, longestStreak / 3) },
    { key: "ten", name: "Ten answers", note: "Give 10 answers", done: totalSessions >= 10, progress: Math.min(1, totalSessions / 10) },
    { key: "medium", name: "Level up", note: "Unlock Medium", done: unlocked.includes("medium"), progress: unlocked.includes("medium") ? 1 : 0 },
    { key: "clean", name: "No umm", note: "An answer with zero fillers", done: cleanAnswer, progress: cleanAnswer ? 1 : 0 },
    { key: "eighty", name: "Sharp", note: "Score 80 or more", done: best >= 80, progress: Math.min(1, best / 80) },
    { key: "streak7", name: "Full week", note: "7-day streak", done: longestStreak >= 7, progress: Math.min(1, longestStreak / 7) },
  ];
}
