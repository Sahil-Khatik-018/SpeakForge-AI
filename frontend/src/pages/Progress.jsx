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
import BarChart from "../components/charts/BarChart";
import LineChart from "../components/charts/LineChart";
import { formatDateTime, formatDay } from "../utils/formatDate";

const formatTotalDuration = (totalSeconds) => {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}m ${String(secs).padStart(2, "0")}s`;
};

const quarters = (top) => [0, top / 4, top / 2, (top * 3) / 4, top];

function ChartCard({ title, value, children }) {
  return (
    <Card className="p-5 sm:p-6 flex flex-col gap-4 min-w-0">
      <header className="flex items-baseline justify-between gap-3">
        <h2 className="font-serif text-[24px] leading-none text-fg">{title}</h2>
        {value !== undefined && <span className="font-mono text-[13px] text-muted tabular-nums">{value}</span>}
      </header>
      {children}
    </Card>
  );
}

function MetricCard({ title, toneClass, points, ticks, unit = "", width }) {
  return (
    <ChartCard title={title} value={`${points[points.length - 1].value}${unit}`}>
      <LineChart label={title} toneClass={toneClass} points={points} ticks={ticks} width={width} />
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

    const byDay = new Map();
    for (const s of ordered) {
      const day = byDay.get(formatDay(s.createdAt)) || { seconds: 0, answers: 0 };
      day.seconds += Number(s.durationSeconds) || Number(s.speechMetrics?.spokenDurationSeconds) || 0;
      day.answers += 1;
      byDay.set(formatDay(s.createdAt), day);
    }
    const days = [...byDay].map(([label, day]) => ({
      key: label,
      label,
      title: label,
      values: [day.seconds / 60],
      rows: [
        { name: "spoken", value: formatTotalDuration(day.seconds) },
        { name: day.answers === 1 ? "answer" : "answers", value: day.answers },
      ],
    }));

    const toPoints = (name, read) =>
      recent.map((s) => {
        const value = Math.round(Number(read(s)) || 0);
        return { key: s._id, label: formatDay(s.createdAt), title: formatDateTime(s.createdAt), value, rows: [{ name, value }] };
      });
    const pace = toPoints("wpm", (s) => s.speechMetrics?.wordsPerMinute);
    const fillers = toPoints("filler words", (s) => s.evaluation?.fillerWordCount);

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

    // Axis tops rounded up so that every tick is a whole number.
    const paceTop = Math.max(160, Math.ceil(Math.max(0, ...pace.map((p) => p.value)) / 40) * 40);
    const fillerTop = Math.max(8, Math.ceil(Math.max(0, ...fillers.map((p) => p.value)) / 4) * 4);

    return {
      totalDurationSec,
      avgWpm,
      topFillers,
      days,
      pace,
      paceTicks: quarters(paceTop),
      score: toPoints("score", (s) => s.evaluation?.overallScore),
      clarity: toPoints("clarity", (s) => s.evaluation?.clarity),
      fillers,
      fillerTicks: quarters(fillerTop),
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
            <ChartCard title="Minutes spoken" value="by day">
              <BarChart bars={analytics.days} unit="m" />
            </ChartCard>
            <MetricCard title="Pace" toneClass="text-fg" points={analytics.pace} ticks={analytics.paceTicks} unit=" wpm" />
          </Item>

          <Item className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <MetricCard title="Score" toneClass="text-ember" points={analytics.score} ticks={quarters(100)} width={280} />
            <MetricCard title="Clarity" toneClass="text-sage dark:text-[#7fc4a8]" points={analytics.clarity} ticks={quarters(100)} width={280} />
            <MetricCard title="Fillers" toneClass="text-[#b8860b] dark:text-sun" points={analytics.fillers} ticks={analytics.fillerTicks} width={280} />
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
