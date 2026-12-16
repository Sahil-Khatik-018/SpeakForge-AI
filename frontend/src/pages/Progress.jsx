import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Mic } from "lucide-react";
import { useAuth } from "../context/useAuth";
import { getDashboardStats } from "../services/dashboard.service";
import { getPracticeHistory } from "../services/practice.service";
import AppShell from "../components/AppShell.jsx";
import Mascot from "../components/brand/Mascot";
import { MASCOT_NAME } from "../components/brand/mascotName";
import { Card, CountUp, Item, Note, PageHead, Skeleton } from "../components/app/ui";
import { btn } from "../components/app/styles";
import { EASE } from "../components/landing/ease";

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

function ChartCard({ title, value, children, className = "" }) {
  return (
    <Card className={`p-5 sm:p-6 flex flex-col gap-4 ${className}`}>
      <header className="flex items-baseline justify-between gap-3">
        <h2 className="font-serif text-[24px] leading-none text-fg">{title}</h2>
        {value !== undefined && <span className="font-mono text-[13px] text-muted tabular-nums">{value}</span>}
      </header>
      {children}
    </Card>
  );
}

function MetricLineChart({ title, toneClass, series, yTicks, maxY, unit = "" }) {
  const width = 420;
  const height = 185;
  const pad = { top: 14, right: 16, bottom: 28, left: 36 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const effectiveMax = Math.max(maxY, 1);

  const coords = series.map((pt, idx) => {
    const x = series.length === 1 ? pad.left + plotW / 2 : pad.left + (idx / (series.length - 1)) * plotW;
    const clamped = Math.max(0, Math.min(effectiveMax, pt.value));
    const y = pad.top + plotH - (clamped / effectiveMax) * plotH;
    return { x, y, label: pt.label, value: pt.value };
  });

  const linePath = buildSmoothPath(coords);
  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x} ${pad.top + plotH} L ${coords[0].x} ${pad.top + plotH} Z`
      : "";
  const last = series.length ? `${series[series.length - 1].value}${unit}` : undefined;

  return (
    <ChartCard title={title} value={last}>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title} className={`w-full h-auto overflow-visible ${toneClass}`}>
        {yTicks.map((tick) => {
          const y = pad.top + plotH - (tick / effectiveMax) * plotH;
          return (
            <g key={tick}>
              <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} className="stroke-line" strokeWidth="1" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" className="fill-muted font-mono text-[10px]">
                {tick}
              </text>
            </g>
          );
        })}

        {coords.map((pt, idx) => {
          const showLabel = coords.length <= 6 || idx === 0 || idx === coords.length - 1 || idx % Math.ceil(coords.length / 4) === 0;
          return showLabel ? (
            <text key={idx} x={pt.x} y={height - 6} textAnchor="middle" className="fill-muted font-mono text-[10px]">
              {pt.label}
            </text>
          ) : null;
        })}

        {areaPath && (
          <motion.path d={areaPath} fill="currentColor" initial={{ opacity: 0 }} animate={{ opacity: 0.06 }} transition={{ duration: 0.8, delay: 1.1 }} />
        )}
        {linePath && (
          <motion.path
            d={linePath}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.3, ease: EASE }}
          />
        )}
        {coords.map((pt, idx) => (
          <motion.circle
            key={idx}
            cx={pt.x}
            cy={pt.y}
            r="4"
            fill="currentColor"
            className="stroke-card"
            strokeWidth="2"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.4 + idx * 0.06 }}
            style={{ transformOrigin: `${pt.x}px ${pt.y}px`, transformBox: "view-box" }}
          >
            <title>{`${pt.label}: ${pt.value}${unit}`}</title>
          </motion.circle>
        ))}
      </svg>
    </ChartCard>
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
  const ticks = [0, maxY / 4, maxY / 2, (maxY * 3) / 4, maxY].map((v) => Number(v.toFixed(1).replace(/\.0$/, "")));
  const barWidth = Math.min(22, Math.max(8, plotW / Math.max(daySeries.length * 2, 1)));

  return (
    <ChartCard title="Minutes spoken" value="by day">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Minutes spoken by day" className="w-full h-auto overflow-visible">
        {ticks.map((tick) => {
          const y = pad.top + plotH - (tick / maxY) * plotH;
          return (
            <g key={tick}>
              <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} className="stroke-line" strokeWidth="1" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" className="fill-muted font-mono text-[10px]">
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
          const showLabel = daySeries.length <= 7 || idx === 0 || idx === daySeries.length - 1 || idx % Math.ceil(daySeries.length / 5) === 0;
          return (
            <g key={d.label}>
              <motion.rect
                x={cx - barWidth / 2}
                width={barWidth}
                rx="5"
                className="fill-ember"
                initial={{ y: pad.top + plotH, height: 0 }}
                animate={{ y, height: barH }}
                transition={{ duration: 0.9, ease: EASE, delay: idx * 0.05 }}
              >
                <title>{`${d.label}: ${d.minutes.toFixed(1)} min`}</title>
              </motion.rect>
              {showLabel && (
                <text x={cx} y={height - 6} textAnchor="middle" className="fill-muted font-mono text-[10px]">
                  {d.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </ChartCard>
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


  const tiles = [
    { label: "Answers given", value: loading ? null : stats?.totalSessions ?? sessions.length },
    { label: "Time spoken", text: loading ? null : formatTotalDuration(analytics.totalDurationSec) },
    { label: "Average pace", value: loading || !analytics.avgWpm ? null : analytics.avgWpm, suffix: "wpm" },
  ];

  return (
    <AppShell
      activePage="progress"
      onNavigate={onNavigate}
      user={user}
      onLogout={logout}
      headerLeft={<span>Progress</span>}
    >
      <PageHead
        eyebrow="Your progress"
        title={<>Every answer <em className="text-ember">counts.</em></>}
        sub="Real numbers from your saved practice: how long you spoke, how fast, how your scores move and which filler words keep coming back."
      />

      {error && <Note>{error}</Note>}

      <Item className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {tiles.map((t) => (
          <Card key={t.label} className="p-5 flex flex-col justify-between gap-6">
            <span className="font-label text-[13px] text-muted">{t.label}</span>
            <p className="font-serif text-[44px] leading-none text-fg tabular-nums">
              {loading ? (
                <Skeleton className="h-10 w-20" />
              ) : t.text ? (
                t.text
              ) : t.value === null || t.value === undefined ? (
                "–"
              ) : (
                <>
                  <CountUp value={t.value} />
                  {t.suffix && <span className="font-mono text-[13px] text-muted ml-1.5">{t.suffix}</span>}
                </>
              )}
            </p>
          </Card>
        ))}
      </Item>

      {loading ? (
        <Item className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Skeleton className="h-64 w-full rounded-[24px]" />
          <Skeleton className="h-64 w-full rounded-[24px]" />
        </Item>
      ) : sessions.length === 0 ? (
        <Item>
          <Card className="p-10 text-center flex flex-col items-center gap-4">
            <Mascot mood="sleepy" size={100} />
            <h2 className="font-serif text-[32px] leading-tight text-fg">Charts wake up after your first answer.</h2>
            <p className="font-body text-[15px] text-muted max-w-md">
              Finish one drill and {MASCOT_NAME} starts tracking your minutes, pace, scores and filler words here.
            </p>
            <button type="button" onClick={() => onStartPractice("easy")} className={btn.ember}>
              <Mic size={17} />
              Start your first drill
            </button>
          </Card>
        </Item>
      ) : (
        <>
          <Item className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <PracticeMinutesBarChart daySeries={analytics.daySeries} />
            <MetricLineChart
              title="Pace"
              toneClass="text-fg"
              series={analytics.wpmSeries}
              yTicks={[0, analytics.wpmMaxRounded * 0.25, analytics.wpmMaxRounded * 0.5, analytics.wpmMaxRounded * 0.75, analytics.wpmMaxRounded]}
              maxY={analytics.wpmMaxRounded}
              unit=" wpm"
            />
          </Item>

          <Item className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <MetricLineChart title="Score" toneClass="text-ember" series={analytics.scoreSeries} yTicks={[0, 25, 50, 75, 100]} maxY={100} />
            <MetricLineChart title="Clarity" toneClass="text-sage dark:text-[#7fc4a8]" series={analytics.claritySeries} yTicks={[0, 25, 50, 75, 100]} maxY={100} />
            <MetricLineChart
              title="Fillers"
              toneClass="text-[#b8860b] dark:text-sun"
              series={analytics.fillerSeries}
              yTicks={[0, Math.round(analytics.fillerMax * 0.3), Math.round(analytics.fillerMax * 0.6), analytics.fillerMax]}
              maxY={analytics.fillerMax}
            />
          </Item>

          <Item>
            <Card className="p-6 sm:p-7 flex flex-col gap-5">
              <h2 className="font-serif text-[26px] leading-none text-fg">Words that keep sneaking in</h2>
              {analytics.topFillers.length === 0 ? (
                <p className="font-body text-[14px] text-muted">No repeat filler words across your recent answers. Nice.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {analytics.topFillers.map(([word, count], i) => (
                    <motion.div
                      key={word}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 + i * 0.07 }}
                      className="rounded-2xl bg-card-2/70 p-4 flex flex-col gap-3"
                    >
                      <span className="font-serif text-[28px] leading-none text-fg line-through decoration-ember decoration-2">{word}</span>
                      <span className="font-mono text-[11.5px] text-muted tabular-nums">
                        {count} {count === 1 ? "answer" : "answers"}
                      </span>
                    </motion.div>
                  ))}
                </div>
              )}
            </Card>
          </Item>
        </>
      )}
    </AppShell>
  );
}
