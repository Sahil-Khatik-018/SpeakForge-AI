import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/useAuth";
import { getDashboardStats } from "../services/dashboard.service";
import {
  getPracticeHistory,
  getPracticeSession,
} from "../services/practice.service";
import { deleteMyAccount, exportMyData } from "../services/user.service";
import AppShell from "../components/AppShell.jsx";

const PAGE_LIMIT = 5;

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const formatDate = (iso) => {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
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

const getScoreBadgeClass = (score) => {
  if (score >= 75) return "bg-success text-on-success";
  if (score >= 50) return "bg-info text-on-info";
  return "bg-warning text-on-warning";
};

export default function Dashboard({
  onNavigate,
  onStartPractice,
  onViewSession,
}) {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [openingId, setOpeningId] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const loadHistoryPage = useCallback(async (page) => {
    setHistoryLoading(true);
    try {
      const res = await getPracticeHistory(page, PAGE_LIMIT);
      setSessions(res.sessions || []);
      setPagination(res.pagination || { page, totalPages: 1, total: 0 });
    } catch (err) {
      setError(
        err?.response?.data?.message || "Couldn't load practice history."
      );
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const loadInitial = async () => {
      setLoading(true);
      setError("");
      try {
        const [statsRes, historyRes] = await Promise.all([
          getDashboardStats(),
          getPracticeHistory(1, PAGE_LIMIT),
        ]);
        if (!active) return;
        setStats(statsRes.stats || null);
        setSessions(historyRes.sessions || []);
        setPagination(
          historyRes.pagination || { page: 1, totalPages: 1, total: 0 }
        );
      } catch (err) {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            "Couldn't load your speaking dashboard right now."
        );
      } finally {
        if (active) setLoading(false);
      }
    };
    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  const handleOpenSession = async (sessionId) => {
    setError("");
    setOpeningId(sessionId);
    try {
      const res = await getPracticeSession(sessionId);
      if (res.session) {
        onViewSession(res.session);
      }
    } catch (err) {
      setError(
        err?.response?.data?.message || "Could not open session details."
      );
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
      logout();
    } catch (err) {
      setError(
        err?.response?.data?.message || "Could not delete your account."
      );
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const firstName = user?.name?.trim()?.split(/\s+/)[0] || "Learner";
  const dailyLimit = stats?.dailyLimit ?? 10;
  const remainingToday = stats?.remainingToday ?? dailyLimit;
  const todaySessions = stats?.todaySessions ?? 0;
  const totalSessions = stats?.totalSessions ?? 0;
  const avgScore =
    stats?.averageScore !== null && stats?.averageScore !== undefined
      ? `${stats.averageScore} / 100`
      : "—";
  const latestScore = stats?.latestSession?.evaluation?.overallScore;

  return (
    <AppShell activePage="dashboard" onNavigate={onNavigate} user={user} onLogout={logout}>
      {error && (
        <div
          role="alert"
          className="p-gutter-md rounded-lg bg-light-surface dark:bg-dark-surface border border-error flex items-center gap-gutter-sm"
        >
          <span
            className="material-symbols-outlined text-title-md text-error shrink-0"
            aria-hidden="true"
          >
            error
          </span>
          <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
            {error}
          </p>
        </div>
      )}

      {/* Greeting Header */}
      <section className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            {getGreeting()}, {firstName}.
          </h1>
          <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            {user?.email ? `${user.email} · ` : ""}Ready for your daily
            speaking drill?
          </p>
        </div>
        {latestScore !== undefined && latestScore !== null && (
          <span className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline font-label text-label-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
            Latest Score: {latestScore} / 100
          </span>
        )}
      </section>

      {/* Featured Forest Green Bento Hero Card */}
      <article className="bg-light-primary dark:bg-dark-surface border border-light-primary dark:border-dark-outline rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg shadow-sm">
        <div className="flex flex-col gap-gutter-sm max-w-xl">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-label text-label-md text-accent uppercase tracking-wider">
              Today&apos;s Practice
            </span>
            <span className="px-gutter-md py-gutter-xs rounded-full bg-light-on-primary/10 dark:bg-dark-surface-secondary font-label text-label-md text-light-on-primary dark:text-dark-on-surface tabular-nums">
              {loading ? "Loading..." : `${remainingToday} of ${dailyLimit} left today`}
            </span>
          </div>
          <h2 className="font-headline text-headline-md text-light-on-primary dark:text-dark-on-surface">
            Daily Speaking Practice
          </h2>
          <p className="font-body text-body-md text-light-on-primary/80 dark:text-dark-on-surface-secondary">
            Answer one interview prompt in 1–2 minutes and receive instant
            clarity, grammar, vocabulary, and filler-word coaching.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartPractice("easy")}
          disabled={!loading && remainingToday <= 0}
          className={`inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-accent text-on-accent font-label text-label-lg shrink-0 transition-opacity duration-state-change ${
            !loading && remainingToday <= 0 ? "opacity-50" : "hover:opacity-90"
          }`}
        >
          <span
            className="material-symbols-outlined text-title-md"
            aria-hidden="true"
          >
            mic
          </span>
          <span>
            {!loading && remainingToday <= 0
              ? "Daily Limit Reached"
              : "Start Speaking Practice"}
          </span>
        </button>
      </article>

      {/* Bento Stats Grid */}
      <section
        aria-label="Speaking statistics"
        className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch"
      >
        <article className="h-full bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md border border-light-outline dark:border-dark-outline rounded-xl p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            Total Sessions
          </span>
          <span className="font-mono text-title-lg sm:text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {loading ? "—" : totalSessions}
          </span>
        </article>
        <article className="h-full bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md border border-light-outline dark:border-dark-outline rounded-xl p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            Average Score
          </span>
          <span className="font-mono text-title-lg sm:text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {loading ? "—" : avgScore}
          </span>
        </article>
        <article className="h-full bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md border border-light-outline dark:border-dark-outline rounded-xl p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            Today&apos;s Sessions
          </span>
          <span className="font-mono text-title-lg sm:text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {loading ? "—" : `${todaySessions} / ${dailyLimit}`}
          </span>
        </article>
        <article className="h-full bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md border border-light-outline dark:border-dark-outline rounded-xl p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            Remaining Today
          </span>
          <span className="font-mono text-title-lg sm:text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {loading ? "—" : remainingToday}
          </span>
        </article>
      </section>

      {/* Paginated History + Privacy & Data Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <article className="lg:col-span-8 bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-md">
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Recent Practice History
            </h2>
            <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary tabular-nums">
              Page {pagination.page} of {pagination.totalPages || 1}
            </span>
          </header>

          {loading || historyLoading ? (
            <div className="py-gutter-xl text-center font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
              Loading your recent sessions...
            </div>
          ) : sessions.length === 0 ? (
            <div className="py-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                No practice sessions completed yet. Start your first session
                above!
              </p>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-light-outline dark:divide-dark-outline">
              {sessions.map((item) => {
                const score = item.evaluation?.overallScore ?? 0;
                const durationLabel = formatDuration(item.durationSeconds);
                return (
                  <div
                    key={item._id}
                    className="py-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
                  >
                    <div className="flex flex-col gap-gutter-xs min-w-0">
                      <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {item.prompt}
                      </p>
                      <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                        {formatDate(item.createdAt)}
                        {durationLabel ? ` · ${durationLabel}` : ""}
                      </span>
                    </div>
                    <div className="flex items-center gap-gutter-md shrink-0">
                      <span
                        className={`inline-flex items-center px-gutter-md py-gutter-xs rounded-full font-label text-label-md tabular-nums ${getScoreBadgeClass(
                          score
                        )}`}
                      >
                        {score} / 100
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenSession(item._id)}
                        disabled={openingId === item._id}
                        className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-secondary dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:opacity-80 transition-opacity duration-state-change"
                      >
                        {openingId === item._id ? "Opening..." : "View"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {pagination.totalPages > 1 && (
            <footer className="pt-gutter-sm border-t border-light-outline dark:border-dark-outline flex items-center justify-between">
              <button
                type="button"
                disabled={pagination.page <= 1 || historyLoading}
                onClick={() => loadHistoryPage(pagination.page - 1)}
                className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-secondary dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline font-label text-label-md text-light-on-surface dark:text-dark-on-surface disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={
                  pagination.page >= pagination.totalPages || historyLoading
                }
                onClick={() => loadHistoryPage(pagination.page + 1)}
                className="px-gutter-md py-gutter-xs rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-secondary dark:hover:bg-dark-surface-secondary disabled:opacity-50"
              >
                Next
              </button>
            </footer>
          )}
        </article>

        <aside className="lg:col-span-4 bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary"
              aria-hidden="true"
            >
              lock
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Privacy &amp; Your Data
            </h2>
          </div>
          <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            Raw audio is never saved. You own your transcripts and evaluation
            history.
          </p>

          <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={handleExport}
              disabled={exporting}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-[10px] bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline font-label text-label-lg text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-secondary dark:hover:bg-dark-surface-secondary transition-colors duration-state-change"
            >
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                download
              </span>
              <span>
                {exporting ? "Preparing JSON..." : "Download My Data (JSON)"}
              </span>
            </button>

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-[10px] bg-error text-on-error font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  delete
                </span>
                <span>Delete Account</span>
              </button>
            ) : (
              <div className="p-gutter-md rounded-lg bg-light-surface-secondary dark:bg-dark-surface-secondary border border-error flex flex-col gap-gutter-sm">
                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  Permanently delete your account and all saved transcripts?
                </p>
                <div className="flex items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    disabled={deleting}
                    className="flex-1 px-gutter-md py-gutter-xs rounded-full bg-error text-on-error font-label text-label-md hover:opacity-90"
                  >
                    {deleting ? "Deleting..." : "Confirm Delete"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    disabled={deleting}
                    className="flex-1 px-gutter-md py-gutter-xs rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </section>
    </AppShell>
  );
}
