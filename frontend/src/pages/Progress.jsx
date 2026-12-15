import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/useAuth";
import { getDashboardStats } from "../services/dashboard.service";
import { getPracticeHistory } from "../services/practice.service";
import AppShell from "../components/AppShell.jsx";

const formatShortDate = (iso) => {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
};

const formatTotalDuration = (totalSeconds) => {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}m ${String(secs).padStart(2, "0")}s`;
};

// Generates smooth quadratic/cubic SVG path through (x, y) points.
const buildSmoothPath = (pts) => {
  if (!pts.length) return "";
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX.toFixed(1)} ${p0.y.toFixed(1)}, ${midX.toFixed(1)} ${p1.y.toFixed(
      1
    )}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
};

function MetricLineChart({
  title,
  icon,
  iconClass = "text-accent",
  strokeColor,
  series,
  yTicks,
  maxY,
  unit = "",
}) {
  const width = 420;
  const height = 185;
  const pad = { top: 14, right: 16, bottom: 28, left: 36 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const effectiveMax = Math.max(maxY, 1);

  const coords = series.map((pt, idx) => {
    const x =
      series.length === 1
        ? pad.left + plotW / 2
        : pad.left + (idx / (series.length - 1)) * plotW;
    const clamped = Math.max(0, Math.min(effectiveMax, pt.value));
    const y = pad.top + plotH - (clamped / effectiveMax) * plotH;
    return { x, y, label: pt.label, value: pt.value };
  });

  const linePath = buildSmoothPath(coords);

  return (
    <article className="bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
      <header className="flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-xs">
          {icon && (
            <span
              className={`material-symbols-outlined text-title-md ${iconClass}`}
              aria-hidden="true"
            >
              {icon}
            </span>
          )}
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            {title}
          </h2>
        </div>
        {series.length > 0 && (
          <span className="font-mono text-mono-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary tabular-nums">
            {series[series.length - 1].value}
            {unit}
          </span>
        )}
      </header>

      <div className="w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={title}
          className="w-full h-auto overflow-visible"
        >
          {/* Horizontal grid lines */}
          {yTicks.map((tick) => {
            const y = pad.top + plotH - (tick / effectiveMax) * plotH;
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  className="stroke-light-outline dark:stroke-dark-outline"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-light-on-surface-secondary dark:fill-dark-on-surface-secondary font-mono text-[10px]"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Vertical grid lines + X labels */}
          {coords.map((pt, idx) => {
            const showLabel =
              coords.length <= 6 ||
              idx === 0 ||
              idx === coords.length - 1 ||
              idx % Math.ceil(coords.length / 4) === 0;
            return (
              <g key={idx}>
                <line
                  x1={pt.x}
                  y1={pad.top}
                  x2={pt.x}
                  y2={pad.top + plotH}
                  className="stroke-light-outline/60 dark:stroke-dark-outline/60"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                {showLabel && (
                  <text
                    x={pt.x}
                    y={height - 6}
                    textAnchor="middle"
                    className="fill-light-on-surface-secondary dark:fill-dark-on-surface-secondary font-mono text-[10px]"
                  >
                    {pt.label}
                  </text>
                )}
              </g>
            );
          })}

          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}

          {coords.map((pt, idx) => (
            <circle
              key={idx}
              cx={pt.x}
              cy={pt.y}
              r="3.5"
              fill={strokeColor}
            >
              <title>{`${pt.label}: ${pt.value}${unit}`}</title>
            </circle>
          ))}
        </svg>
      </div>
    </article>
  );
}

function PracticeMinutesBarChart({ daySeries }) {
  const width = 480;
  const height = 185;
  const pad = { top: 14, right: 16, bottom: 28, left: 36 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const rawMax = Math.max(...daySeries.map((d) => d.minutes), 2);
  const maxY = Math.max(4, Math.ceil(rawMax / 2) * 2);
  const ticks = [0, maxY / 4, maxY / 2, (maxY * 3) / 4, maxY].map((v) =>
    Number(v.toFixed(1).replace(/\.0$/, ""))
  );

  const barWidth = Math.min(20, Math.max(8, plotW / Math.max(daySeries.length * 2, 1)));

  return (
    <article className="bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
      <header className="flex items-center justify-between gap-gutter-sm">
        <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
          Practice Minutes
        </h2>
        <span className="font-mono text-mono-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary tabular-nums">
          By session day
        </span>
      </header>

      <div className="w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Practice Minutes"
          className="w-full h-auto overflow-visible"
        >
          {ticks.map((tick) => {
            const y = pad.top + plotH - (tick / maxY) * plotH;
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  className="stroke-light-outline dark:stroke-dark-outline"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-light-on-surface-secondary dark:fill-dark-on-surface-secondary font-mono text-[10px]"
                >
                  {tick}m
                </text>
              </g>
            );
          })}

          {daySeries.map((d, idx) => {
            const slotW = plotW / Math.max(daySeries.length, 1);
            const cx = pad.left + slotW * idx + slotW / 2;
            const barH = Math.max(4, (d.minutes / maxY) * plotH);
            const y = pad.top + plotH - barH;
            const showLabel =
              daySeries.length <= 7 ||
              idx === 0 ||
              idx === daySeries.length - 1 ||
              idx % Math.ceil(daySeries.length / 5) === 0;
            return (
              <g key={d.label}>
                <rect
                  x={cx - barWidth / 2}
                  y={y}
                  width={barWidth}
                  height={barH}
                  rx="4"
                  fill="#38BDF8"
                >
                  <title>{`${d.label}: ${d.minutes.toFixed(1)} min`}</title>
                </rect>
                {showLabel && (
                  <text
                    x={cx}
                    y={height - 6}
                    textAnchor="middle"
                    className="fill-light-on-surface-secondary dark:fill-dark-on-surface-secondary font-mono text-[10px]"
                  >
                    {d.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </article>
  );
}

export default function Progress({ onNavigate, onStartPractice }) {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadProgress = async () => {
      setLoading(true);
      setError("");
      try {
        const [statsRes, historyRes] = await Promise.all([
          getDashboardStats(),
          getPracticeHistory(1, 50),
        ]);
        if (!active) return;
        setStats(statsRes.stats || null);
        setSessions(historyRes.sessions || []);
      } catch (err) {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            "Couldn't load your speaking progress right now."
        );
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProgress();
    return () => {
      active = false;
    };
  }, []);

  const analytics = useMemo(() => {
    const ordered = [...sessions].reverse();
    const recent = ordered.slice(-10);

    const totalDurationSec = ordered.reduce(
      (sum, s) =>
        sum +
        (Number(s.durationSeconds) ||
          Number(s.speechMetrics?.spokenDurationSeconds) ||
          0),
      0
    );

    const wpmValues = ordered
      .map((s) => Number(s.speechMetrics?.wordsPerMinute) || 0)
      .filter((v) => v > 0);
    const avgWpm = wpmValues.length
      ? Math.round(wpmValues.reduce((a, b) => a + b, 0) / wpmValues.length)
      : 0;

    // Group minutes by short calendar date
    const byDay = new Map();
    for (const s of ordered) {
      const label = formatShortDate(s.createdAt) || "Session";
      const secs =
        Number(s.durationSeconds) ||
        Number(s.speechMetrics?.spokenDurationSeconds) ||
        0;
      byDay.set(label, (byDay.get(label) || 0) + secs / 60);
    }
    const daySeries = [...byDay.entries()].map(([label, minutes]) => ({
      label,
      minutes,
    }));

    const wpmSeries = recent.map((s) => ({
      label: formatShortDate(s.createdAt),
      value: Math.round(Number(s.speechMetrics?.wordsPerMinute) || 0),
    }));

    const scoreSeries = recent.map((s) => ({
      label: formatShortDate(s.createdAt),
      value: Math.round(Number(s.evaluation?.overallScore) || 0),
    }));

    const claritySeries = recent.map((s) => ({
      label: formatShortDate(s.createdAt),
      value: Math.round(Number(s.evaluation?.clarity) || 0),
    }));

    const fillerSeries = recent.map((s) => ({
      label: formatShortDate(s.createdAt),
      value: Number(s.evaluation?.fillerWordCount) || 0,
    }));

    const fillerTally = new Map();
    for (const s of ordered) {
      for (const word of s.evaluation?.fillerWords || []) {
        const clean = String(word || "").trim().toLowerCase();
        if (!clean) continue;
        fillerTally.set(clean, (fillerTally.get(clean) || 0) + 1);
      }
    }
    const topFillers = [...fillerTally.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);

    const maxWpm = Math.max(160, ...wpmSeries.map((d) => d.value));
    const wpmMaxRounded = Math.ceil(maxWpm / 40) * 40;
    const fillerMax = Math.max(
      10,
      Math.ceil(Math.max(0, ...fillerSeries.map((d) => d.value)) / 5) * 5
    );

    return {
      totalDurationSec,
      avgWpm,
      daySeries,
      wpmSeries,
      scoreSeries,
      claritySeries,
      fillerSeries,
      topFillers,
      wpmMaxRounded,
      fillerMax,
    };
  }, [sessions]);

  return (
    <AppShell
      activePage="progress"
      onNavigate={onNavigate}
      user={user}
      onLogout={logout}
      headerLeft={
        <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
          Analytics · Real Speaking History
        </span>
      }
    >
      <div>
        <h1 className="font-headline text-headline-lg-mobile sm:text-headline-md text-light-on-surface dark:text-dark-on-surface mb-gutter-xs">
          Progress Dashboard
        </h1>
        <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
          Real speaking duration, pace, score progression, and filler-word
          trends computed from your saved practice sessions.
        </p>
      </div>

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

      {/* Top 3 Real Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-stretch">
        <article className="h-full bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            Questions Completed
          </span>
          <span className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {loading ? "—" : stats?.totalSessions ?? sessions.length}
          </span>
        </article>
        <article className="h-full bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            Total Speaking Duration
          </span>
          <span className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {loading ? "—" : formatTotalDuration(analytics.totalDurationSec)}
          </span>
        </article>
        <article className="h-full bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            Average Speaking Pace
          </span>
          <span className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {loading
              ? "—"
              : analytics.avgWpm > 0
              ? `${analytics.avgWpm} WPM`
              : "—"}
          </span>
        </article>
      </section>

      {loading ? (
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-xl text-center font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
          Loading your charts...
        </div>
      ) : sessions.length === 0 ? (
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Complete your first session to unlock charts
          </h2>
          <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary max-w-md">
            As soon as you finish speaking drills, this dashboard charts your
            real practice minutes, speaking pace, score trends, and filler
            words.
          </p>
          <button
            type="button"
            onClick={() => onStartPractice("easy")}
            className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90"
          >
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              mic
            </span>
            <span>Start Speaking Practice</span>
          </button>
        </div>
      ) : (
        <>
          {/* Row 1: Practice Minutes + Words Per Minute */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
            <PracticeMinutesBarChart daySeries={analytics.daySeries} />
            <MetricLineChart
              title="Words Per Minute"
              strokeColor="#38BDF8"
              series={analytics.wpmSeries}
              yTicks={[
                0,
                analytics.wpmMaxRounded * 0.25,
                analytics.wpmMaxRounded * 0.5,
                analytics.wpmMaxRounded * 0.75,
                analytics.wpmMaxRounded,
              ]}
              maxY={analytics.wpmMaxRounded}
              unit=" WPM"
            />
          </section>

          {/* Row 2: Overall Score + Clarity Score + Filler Words */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            <MetricLineChart
              title="Overall Score"
              icon="star"
              iconClass="text-warning"
              strokeColor="#EAB308"
              series={analytics.scoreSeries}
              yTicks={[0, 25, 50, 75, 100]}
              maxY={100}
              unit="/100"
            />
            <MetricLineChart
              title="Clarity Score"
              icon="speed"
              iconClass="text-success"
              strokeColor="#22C55E"
              series={analytics.claritySeries}
              yTicks={[0, 25, 50, 75, 100]}
              maxY={100}
              unit="/100"
            />
            <MetricLineChart
              title="Filler Words"
              icon="error_outline"
              iconClass="text-warning"
              strokeColor="#F97316"
              series={analytics.fillerSeries}
              yTicks={[
                0,
                Math.round(analytics.fillerMax * 0.3),
                Math.round(analytics.fillerMax * 0.6),
                analytics.fillerMax,
              ]}
              maxY={analytics.fillerMax}
            />
          </section>

          {/* Top Filler Words Real Summary */}
          <section className="bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Recurring Filler Words
            </h2>
            {analytics.topFillers.length === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                No repeated filler words recorded across your recent sessions.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
                {analytics.topFillers.map(([word, count]) => (
                  <div
                    key={word}
                    className="p-gutter-md rounded-lg bg-light-surface-secondary dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline flex items-center justify-between"
                  >
                    <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                      “{word}”
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary tabular-nums">
                      {count} {count === 1 ? "session" : "sessions"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </AppShell>
  );
}
