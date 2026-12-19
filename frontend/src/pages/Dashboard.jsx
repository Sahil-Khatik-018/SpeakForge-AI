import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Download, Lock, Mic, ShieldCheck, Trash2 } from "lucide-react";
import { useAuth } from "../context/useAuth";
import { getDashboardStats } from "../services/dashboard.service";
import { getPracticeHistory, getPracticeSession } from "../services/practice.service";
import { deleteMyAccount, exportMyData } from "../services/user.service";
import AppShell from "../components/AppShell.jsx";
import Mascot from "../components/brand/Mascot";
import { MASCOT_NAME } from "../components/brand/mascotName";
import { Bubble, Card, Item, Note, PageHead, Skeleton } from "../components/app/ui";
import { btn, scoreTone } from "../components/app/styles";
import ReviewCard from "../components/dashboard/ReviewCard";
import { milestones, scoreTrend, skillSnapshot, thisWeek, todaysFocus } from "../components/dashboard/insights";
import {
  FocusCard,
  GettingStarted,
  GoalRing,
  Milestones,
  PhraseBank,
  BirthdayCard,
  ScoreTrend,
  SkillSnapshot,
  WeekStrip,
} from "../components/dashboard/Widgets";
import { clearUserValues, GUIDE_READ_KEY, readUserValue, writeUserValue } from "../utils/userStore";

// One request for the last 30 answers feeds every insight and the recent list.
const HISTORY_SIZE = 30;
const PAGE_SIZE = 5;

const LEVELS = [
  { key: "easy", name: "Easy", note: "Warm-ups about you and your day" },
  { key: "medium", name: "Medium", note: "The interview questions everyone asks" },
  { key: "hard", name: "Hard", note: "Tougher questions with pressure" },
  { key: "roleplay", name: "Roleplay", note: "Real scenes: HR talk, client call" },
];

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const formatDate = (iso) => {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  } catch {
    return "";
  }
};

const formatDuration = (seconds) => {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  if (!s) return "";
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
};

const guideRead = () => {
  try {
    return localStorage.getItem(GUIDE_READ_KEY) === "1";
  } catch {
    return false;
  }
};

function mascotLine({ loading, totalSessions, remainingToday, streak, latestScore, goalMet }) {
  if (loading) return { mood: "thinking", text: "Getting your day ready…" };
  if (remainingToday <= 0) return { mood: "sleepy", text: "That's every drill for today. Rest your voice, see you tomorrow." };
  if (totalSessions === 0) return { mood: "wave", text: `Hi, I'm ${MASCOT_NAME}. Let's do your very first answer. Just two minutes.` };
  if (goalMet) return { mood: "happy", text: "Daily goal done. One more is a bonus." };
  if (streak >= 2) return { mood: "happy", text: `Day ${streak} in a row. Keep the spark alive.` };
  if (typeof latestScore === "number" && latestScore < 60) return { mood: "cheer", text: "Last one was a warm-up. This one will be better." };
  return { mood: "wave", text: "One question, out loud. Ready when you are." };
}

export default function Dashboard({ onNavigate, onStartPractice, onViewSession }) {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [openingId, setOpeningId] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [goal, setGoal] = useState(() => readUserValue(user, "goal", 1));
  const [hideStart, setHideStart] = useState(() => readUserValue(user, "hide_start", false));

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [statsRes, historyRes] = await Promise.all([getDashboardStats(), getPracticeHistory(1, HISTORY_SIZE)]);
        if (!active) return;
        setStats(statsRes.stats || null);
        setSessions(Array.isArray(historyRes.sessions) ? historyRes.sessions : []);
      } catch (err) {
        if (!active) return;
        setError(err?.response?.data?.message || "Couldn't load your speaking dashboard right now.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const insights = useMemo(() => {
    const snapshot = skillSnapshot(sessions);
    return { snapshot, focus: todaysFocus(snapshot), trend: scoreTrend(sessions), week: thisWeek(sessions) };
  }, [sessions]);

  // Prefer suggestions from history if the API includes them; otherwise use those saved from opened results.
  const phrases = useMemo(() => {
    const fromHistory = [];
    const seen = new Set();
    for (const s of sessions) {
      for (const t of s.evaluation?.suggestions || []) {
        const text = String(t || "").trim();
        if (text && !seen.has(text)) {
          seen.add(text);
          fromHistory.push({ text });
        }
      }
    }
    return fromHistory.length ? fromHistory.slice(0, 40) : readUserValue(user, "phrases", []);
  }, [sessions, user]);

  const handleGoal = (g) => {
    setGoal(g);
    writeUserValue(user, "goal", g);
  };

  const handleHideStart = () => {
    setHideStart(true);
    writeUserValue(user, "hide_start", true);
  };

  const handleOpenSession = async (sessionId) => {
    setError("");
    setOpeningId(sessionId);
    try {
      const res = await getPracticeSession(sessionId);
      if (res.session) onViewSession(res.session);
    } catch (err) {
      setError(err?.response?.data?.message || "Could not open session details.");
    } finally {
      setOpeningId(null);
    }
  };

  const handleExport = async () => {
    setError("");
    setExporting(true);
    try {
      await exportMyData();
    } catch (err) {
      setError(err?.response?.data?.message || "Could not export your data.");
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    setError("");
    setDeleting(true);
    try {
      await deleteMyAccount();
      clearUserValues(user);
      logout();
    } catch (err) {
      setError(err?.response?.data?.message || "Could not delete your account.");
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const firstName = user?.name?.trim()?.split(/\s+/)[0] || "there";
  const dailyLimit = stats?.dailyLimit ?? 10;
  const remainingToday = stats?.remainingToday ?? dailyLimit;
  const todaySessions = stats?.todaySessions ?? 0;
  const totalSessions = stats?.totalSessions ?? 0;
  const streak = stats?.currentStreak ?? 0;
  const longestStreak = stats?.longestStreak ?? 0;
  const unlocked = stats?.unlockedLevels || ["easy"];
  const nextUnlock = stats?.nextUnlock || null;
  const latestScore = stats?.latestSession?.evaluation?.overallScore;
  const limitReached = !loading && remainingToday <= 0;
  const goalMet = !loading && todaySessions >= goal;
  const bestLevel = unlocked[unlocked.length - 1] || "easy";
  const line = mascotLine({ loading, totalSessions, remainingToday, streak, latestScore, goalMet });
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  const totalPages = Math.max(1, Math.ceil(sessions.length / PAGE_SIZE));
  const pageItems = sessions.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const startSteps = [
    { key: "first", label: "Give your first answer", done: totalSessions >= 1, action: "practice" },
    { key: "guide", label: "Read the 2-minute speaking guide", done: guideRead(), action: "guides" },
    { key: "streak", label: "Practice 3 days in a row", done: longestStreak >= 3, action: "practice" },
    { key: "medium", label: "Unlock the Medium level", done: unlocked.includes("medium"), action: "practice" },
  ];
  const showStart = !loading && !hideStart && startSteps.some((s) => !s.done);
  const badges = milestones({ totalSessions, longestStreak, unlocked, sessions });

  return (
    <AppShell activePage="dashboard" onNavigate={onNavigate} user={user} onLogout={logout}>
      {error && <Note>{error}</Note>}

      <PageHead
        eyebrow={today}
        title={`${getGreeting()}, ${firstName}.`}
        right={<GoalRing done={todaySessions} goal={goal} onChange={handleGoal} loading={loading} />}
      />

      {user.isBirthday && (
        <Item>
          <BirthdayCard name={firstName} />
        </Item>
      )}

      {showStart && (
        <Item>
          <GettingStarted
            steps={startSteps}
            onDismiss={handleHideStart}
            onAction={(a) => (a === "guides" ? onNavigate("guides") : onStartPractice("easy"))}
          />
        </Item>
      )}

      {/* Today's drill */}
      <Item>
        <section className="relative overflow-hidden rounded-[28px] bg-ink text-paper dark:bg-card dark:ring-1 dark:ring-line p-6 sm:p-9 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-8 items-center">
          <div className="relative flex flex-col gap-5 max-w-xl">
            <span className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-paper/50">Today&apos;s drill</span>
            <h2 className="font-serif text-[36px] sm:text-[46px] leading-[1.02] tracking-[-0.01em]">
              {limitReached ? (
                <>You&apos;re done for <em className="text-ember">today.</em></>
              ) : (
                <>One question. <em className="text-ember">Out loud.</em></>
              )}
            </h2>
            <p className="font-body text-[15px] text-paper/65 max-w-[46ch]">
              Answer in one or two minutes. You get clarity, grammar, pace and filler-word feedback right after.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button type="button" onClick={() => onStartPractice("easy")} disabled={loading || limitReached} className={btn.ember}>
                <Mic size={18} strokeWidth={2.1} />
                {limitReached ? "Daily limit reached" : "Start speaking"}
                {!limitReached && <ArrowRight size={16} />}
              </button>
              <div className="flex items-center gap-2" aria-label={`${todaySessions} of ${dailyLimit} drills used today`}>
                <div className="flex gap-1">
                  {Array.from({ length: dailyLimit }).map((_, i) => (
                    <motion.span
                      key={i}
                      initial={{ scaleY: 0.3, opacity: 0 }}
                      animate={{ scaleY: 1, opacity: 1 }}
                      transition={{ delay: 0.4 + i * 0.04 }}
                      className={`w-1.5 h-5 rounded-full ${i < todaySessions ? "bg-ember" : "bg-paper/15"}`}
                    />
                  ))}
                </div>
                <span className="font-mono text-[12px] text-paper/55 tabular-nums">{loading ? "…" : `${remainingToday} left today`}</span>
              </div>
            </div>
          </div>

          <div className="relative flex flex-col items-center md:items-end gap-3 md:pr-2">
            <AnimatePresence mode="wait">
              <motion.div key={line.text} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Bubble tail="center" variant="ink" className="max-w-[240px]">
                  {line.text}
                </Bubble>
              </motion.div>
            </AnimatePresence>
            <Mascot mood={line.mood} size={128} followCursor />
          </div>

          <div className="pointer-events-none absolute -right-20 -top-24 w-80 h-80 rounded-full border border-paper/[0.07]" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-4 -top-8 w-48 h-48 rounded-full border border-paper/[0.07]" aria-hidden="true" />
        </section>
      </Item>

      {/* Coaching: focus + week */}
      <Item className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {loading ? (
          <>
            <Skeleton className="lg:col-span-7 h-64 rounded-[24px]" />
            <Skeleton className="lg:col-span-5 h-64 rounded-[24px]" />
          </>
        ) : (
          <>
            {insights.focus && (
              <div className="lg:col-span-7">
                <FocusCard focus={insights.focus} onPractice={() => onStartPractice(bestLevel)} disabled={limitReached} />
              </div>
            )}
            <div className={insights.focus ? "lg:col-span-5" : "lg:col-span-12"}>
              <WeekStrip days={insights.week} streak={streak} />
            </div>
          </>
        )}
      </Item>

      {/* Am I improving? */}
      {!loading && sessions.length > 0 && (
        <Item className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SkillSnapshot snapshot={insights.snapshot} />
          <ScoreTrend points={insights.trend} onOpenProgress={() => onNavigate("progress")} />
        </Item>
      )}

      {/* Levels */}
      <Item as="section" aria-labelledby="levels-title" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="levels-title" className="font-serif text-[30px] leading-none text-fg">Your levels</h2>
          {nextUnlock && (
            <span className="font-mono text-[12px] text-muted">
              {nextUnlock.sessionsRemaining} more {nextUnlock.sessionsRemaining === 1 ? "session" : "sessions"} to unlock {nextUnlock.nextLabel}
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {LEVELS.map((lvl, i) => {
            const open = unlocked.includes(lvl.key);
            return (
              <motion.button
                key={lvl.key}
                type="button"
                disabled={!open || limitReached}
                onClick={() => onStartPractice(lvl.key)}
                whileHover={open && !limitReached ? { y: -4 } : undefined}
                transition={{ type: "spring", stiffness: 400, damping: 28 }}
                className={`group text-left rounded-[22px] border p-5 flex flex-col gap-8 min-h-[168px] transition-colors ${
                  open ? "bg-card border-line hover:border-fg/30" : "bg-transparent border-dashed border-line"
                } disabled:cursor-not-allowed`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[12px] text-muted">0{i + 1}</span>
                  {open ? (
                    <span className="w-8 h-8 rounded-full bg-card-2 grid place-items-center text-fg group-hover:bg-ember group-hover:text-ink transition-colors">
                      <ArrowUpRight size={16} />
                    </span>
                  ) : (
                    <Lock size={16} className="text-muted" />
                  )}
                </div>
                <div>
                  <p className={`font-serif text-[28px] leading-none ${open ? "text-fg" : "text-muted"}`}>{lvl.name}</p>
                  <p className="mt-2 font-body text-[13px] text-muted leading-snug">{lvl.note}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </Item>

      {!loading && (
        <Item>
          <Milestones items={badges} />
        </Item>
      )}

      {/* History + phrases + data */}
      <Item className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <Card as="section" className="lg:col-span-7 p-5 sm:p-7 flex flex-col gap-4">
          <header className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-[30px] leading-none text-fg">Recent answers</h2>
            {totalPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="w-9 h-9 rounded-full grid place-items-center border border-line text-fg hover:bg-card-2 disabled:opacity-35"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="px-2 font-mono text-[12px] text-muted tabular-nums">
                  {page}/{totalPages}
                </span>
                <button
                  type="button"
                  aria-label="Next page"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="w-9 h-9 rounded-full grid place-items-center border border-line text-fg hover:bg-card-2 disabled:opacity-35"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </header>

          {loading ? (
            <div className="flex flex-col gap-3 py-2">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <div className="py-10 flex flex-col items-center text-center gap-3">
              <Mascot mood="sleepy" size={84} />
              <p className="font-body text-[15px] text-muted max-w-[34ch]">
                Nothing here yet. Your answers and scores will show up after your first drill.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col">
              {pageItems.map((item, i) => {
                const score = item.evaluation?.overallScore ?? 0;
                const tone = scoreTone(score);
                const durationLabel = formatDuration(item.durationSeconds);
                return (
                  <motion.li
                    key={item._id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="border-t border-line first:border-t-0"
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenSession(item._id)}
                      disabled={openingId === item._id}
                      className="group w-full py-4 flex items-center gap-4 text-left"
                    >
                      <span className={`shrink-0 w-12 h-12 rounded-2xl grid place-items-center font-mono text-[15px] font-semibold tabular-nums ${tone.chip}`}>
                        {score}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block font-body text-[15px] text-fg truncate group-hover:underline decoration-line underline-offset-4">
                          {item.prompt}
                        </span>
                        <span className="block mt-0.5 font-mono text-[11.5px] text-muted">
                          {formatDate(item.createdAt)}
                          {durationLabel ? ` · ${durationLabel}` : ""}
                        </span>
                      </span>
                      <span className="shrink-0 font-label text-[13px] text-muted group-hover:text-fg inline-flex items-center gap-1">
                        {openingId === item._id ? "Opening…" : "View"}
                        <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </Card>

        <div className="lg:col-span-5 flex flex-col gap-4">
          <PhraseBank phrases={phrases} />
          <ReviewCard />

          <Card as="aside" className="p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-sage-soft dark:bg-sage/20 text-sage dark:text-[#7fc4a8] grid place-items-center">
                <ShieldCheck size={17} />
              </span>
              <h2 className="font-serif text-[24px] leading-none text-fg">Your data</h2>
            </div>
            <p className="font-body text-[13.5px] text-muted">
              Your voice recording is never saved. Transcripts and scores are yours to download or delete.
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleExport} disabled={exporting} className={btn.ghost}>
                <Download size={15} />
                {exporting ? "Preparing…" : "Download my data"}
              </button>
              {!confirmDelete && (
                <button type="button" onClick={() => setConfirmDelete(true)} className={`${btn.quiet} !text-error hover:!bg-error/10`}>
                  <Trash2 size={15} />
                  Delete account
                </button>
              )}
            </div>
            <AnimatePresence initial={false}>
              {confirmDelete && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-2xl border border-error/40 bg-error/5 p-4 flex flex-col gap-3"
                >
                  <p className="font-body text-[14px] text-fg">Delete your account and every saved transcript? This can&apos;t be undone.</p>
                  <div className="flex gap-2">
                    <button type="button" onClick={handleDeleteAccount} disabled={deleting} className={`${btn.danger} flex-1`}>
                      {deleting ? "Deleting…" : "Delete"}
                    </button>
                    <button type="button" onClick={() => setConfirmDelete(false)} disabled={deleting} className={`${btn.ghost} flex-1`}>
                      Cancel
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        </div>
      </Item>
    </AppShell>
  );
}
