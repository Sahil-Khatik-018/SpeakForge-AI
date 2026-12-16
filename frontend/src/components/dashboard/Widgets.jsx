import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Check,
  Copy,
  Crosshair,
  Flame,
  Minus,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { Card } from "../app/ui";
import { btn } from "../app/styles";
import { EASE } from "../landing/ease";
import Mascot from "../brand/Mascot";
import { IDEAL_PACE } from "./insights";

/* ---------- Daily goal ring ---------- */

const GOALS = [1, 3, 5];

export function GoalRing({ done, goal, onChange, loading }) {
  const pct = goal ? Math.min(1, done / goal) : 0;
  const r = 26;
  const c = 2 * Math.PI * r;
  const met = !loading && done >= goal;
  return (
    <div className="flex items-center gap-4 rounded-full border border-line bg-card pl-2 pr-4 py-2">
      <div className="relative w-[64px] h-[64px] grid place-items-center">
        <svg width="64" height="64" className="-rotate-90" aria-hidden="true">
          <circle cx="32" cy="32" r={r} fill="none" strokeWidth="6" className="stroke-card-2" />
          <motion.circle
            cx="32"
            cy="32"
            r={r}
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            className={met ? "stroke-sage dark:stroke-[#7fc4a8]" : "stroke-ember"}
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: c * (1 - pct) }}
            transition={{ duration: 1.2, ease: EASE }}
          />
        </svg>
        <span className="absolute font-mono text-[13px] font-medium text-fg tabular-nums">
          {loading ? "–" : `${Math.min(done, goal)}/${goal}`}
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="font-label text-[13px] text-fg">{met ? "Daily goal done" : "Daily goal"}</span>
        <div className="flex gap-1" role="radiogroup" aria-label="Answers per day">
          {GOALS.map((g) => (
            <button
              key={g}
              type="button"
              role="radio"
              aria-checked={goal === g}
              onClick={() => onChange(g)}
              className={`h-6 min-w-6 px-2 rounded-full font-mono text-[11px] transition-colors ${
                goal === g ? "bg-invert text-on-invert" : "text-muted hover:text-fg hover:bg-card-2"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Today's focus ---------- */

export function FocusCard({ focus, onPractice, disabled }) {
  if (!focus) return null;
  return (
    <Card className="p-6 sm:p-7 flex flex-col gap-5 h-full">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.14em] text-muted">
          <Crosshair size={14} className="text-ember" />
          Today&apos;s focus
        </span>
        <span className="font-mono text-[11px] text-muted">from your last 5 answers</span>
      </div>
      <div>
        <h2 className="font-serif text-[36px] leading-none text-fg">{focus.title}</h2>
        <p className="mt-2 font-body text-[14px] text-muted">{focus.why}</p>
      </div>
      <p className="rounded-2xl bg-ember-soft/60 dark:bg-ember/10 px-4 py-3 font-body text-[14.5px] leading-relaxed text-fg">
        <span className="font-medium">Try this: </span>
        {focus.tip}
      </p>
      <button type="button" onClick={onPractice} disabled={disabled} className={`${btn.primary} self-start mt-auto`}>
        Practice with this in mind
        <ArrowRight size={15} />
      </button>
    </Card>
  );
}

/* ---------- Week strip ---------- */

export function WeekStrip({ days, streak }) {
  return (
    <Card className="p-5 sm:p-6 flex flex-col gap-5 h-full">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-[26px] leading-none text-fg">This week</h2>
        <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-muted">
          <Flame size={14} className={streak > 0 ? "text-ember" : ""} fill={streak > 0 ? "currentColor" : "none"} />
          {streak} day streak
        </span>
      </div>
      <ol className="grid grid-cols-7 gap-1.5">
        {days.map((d, i) => {
          const active = d.count > 0;
          return (
            <li key={i} className="flex flex-col items-center gap-2">
              <span className={`font-mono text-[11px] ${d.isToday ? "text-fg" : "text-muted"}`}>{d.label}</span>
              <motion.span
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 + i * 0.05, type: "spring", stiffness: 400, damping: 22 }}
                title={`${d.count} ${d.count === 1 ? "answer" : "answers"}`}
                className={`w-full aspect-square rounded-2xl grid place-items-center ${
                  active
                    ? "bg-ember text-ink"
                    : d.isFuture
                      ? "border border-dashed border-line text-muted/50"
                      : "bg-card-2 text-muted"
                } ${d.isToday ? "ring-2 ring-offset-2 ring-offset-card ring-fg/70" : ""}`}
              >
                {active ? <Flame size={20} fill="currentColor" /> : <span className="font-mono text-[13px]">{d.date}</span>}
              </motion.span>
            </li>
          );
        })}
      </ol>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-card-2/60 px-4 py-3">
          <p className="font-serif text-[28px] leading-none text-fg tabular-nums">{days.reduce((n, d) => n + d.count, 0)}</p>
          <p className="mt-1 font-mono text-[11px] text-muted">answers this week</p>
        </div>
        <div className="rounded-2xl bg-card-2/60 px-4 py-3">
          <p className="font-serif text-[28px] leading-none text-fg tabular-nums">
            {days.filter((d) => d.count > 0).length}
            <span className="font-mono text-[12px] text-muted">/7</span>
          </p>
          <p className="mt-1 font-mono text-[11px] text-muted">days active</p>
        </div>
      </div>
      <p className="font-body text-[13px] text-muted mt-auto">
        {days.find((d) => d.isToday)?.count ? "Today is lit. Come back tomorrow to keep it going." : "One answer today lights up the box."}
      </p>
    </Card>
  );
}

/* ---------- Skill snapshot ---------- */

function Delta({ value, lowerIsBetter = false, unit = "" }) {
  if (value === null || Math.abs(value) < 0.5) {
    return (
      <span className="inline-flex items-center gap-0.5 font-mono text-[11.5px] text-muted">
        <Minus size={12} />
        steady
      </span>
    );
  }
  const better = lowerIsBetter ? value < 0 : value > 0;
  const Icon = value > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={`inline-flex items-center gap-0.5 font-mono text-[11.5px] ${
        better ? "text-sage dark:text-[#7fc4a8]" : "text-ember-deep dark:text-[#f0835e]"
      }`}
    >
      <Icon size={13} />
      {value > 0 ? "+" : ""}
      {Math.round(value)}
      {unit}
    </span>
  );
}

export function SkillSnapshot({ snapshot }) {
  const paceOk =
    snapshot.pace.now !== null && snapshot.pace.now >= IDEAL_PACE[0] && snapshot.pace.now <= IDEAL_PACE[1];
  const rows = [
    { label: "Score", value: snapshot.score.now, delta: snapshot.score.delta, max: 100 },
    { label: "Clarity", value: snapshot.clarity.now, delta: snapshot.clarity.delta, max: 100 },
    { label: "Fillers / answer", value: snapshot.fillers.now, delta: snapshot.fillers.delta, lowerIsBetter: true, max: 10, decimals: 1 },
    {
      label: "Pace",
      value: snapshot.pace.now,
      delta: null,
      unit: " wpm",
      note: snapshot.pace.now === null ? "" : paceOk ? "in the sweet spot" : `aim ${IDEAL_PACE[0]}–${IDEAL_PACE[1]}`,
    },
  ];
  return (
    <Card className="p-5 sm:p-6 flex flex-col gap-4 h-full">
      <div className="flex items-baseline justify-between">
        <h2 className="font-serif text-[26px] leading-none text-fg">Your skills</h2>
        <span className="font-mono text-[11px] text-muted">last 5 vs 5 before</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {rows.map((r) => (
          <div key={r.label} className="rounded-2xl bg-card-2/60 p-4 flex flex-col gap-2">
            <span className="font-label text-[12.5px] text-muted">{r.label}</span>
            <span className="font-serif text-[34px] leading-none text-fg tabular-nums">
              {r.value === null ? "–" : r.decimals ? r.value.toFixed(r.decimals) : Math.round(r.value)}
              {r.unit && r.value !== null && <span className="font-mono text-[11px] text-muted">{r.unit}</span>}
            </span>
            {r.note !== undefined ? (
              <span className="font-mono text-[11.5px] text-muted">{r.note}</span>
            ) : (
              <Delta value={r.delta} lowerIsBetter={r.lowerIsBetter} />
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---------- Score trend ---------- */

export function ScoreTrend({ scores, onOpenProgress }) {
  const w = 320;
  const h = 150;
  const pad = 12;
  const left = 26;
  // Zoom the scale to the scores so small improvements are visible.
  const lo = Math.max(0, Math.floor((Math.min(...scores) - 8) / 10) * 10);
  const hi = Math.min(100, Math.ceil((Math.max(...scores) + 8) / 10) * 10);
  const yOf = (v) => h - pad - ((v - lo) / Math.max(1, hi - lo)) * (h - pad * 2);
  const pts = scores.map((v, i) => ({
    x: scores.length === 1 ? (left + w) / 2 : left + (i / (scores.length - 1)) * (w - left - pad),
    y: yOf(v),
  }));
  const ticks = [lo, Math.round((lo + hi) / 2), hi];
  const line = pts.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const first = scores[0];
  const last = scores[scores.length - 1];
  const change = scores.length > 1 ? last - first : null;
  return (
    <Card className="p-5 sm:p-6 flex flex-col gap-4 h-full">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-serif text-[26px] leading-none text-fg">Score trend</h2>
        {change !== null && (
          <span className={`font-mono text-[12px] ${change >= 0 ? "text-sage dark:text-[#7fc4a8]" : "text-ember-deep dark:text-[#f0835e]"}`}>
            {change >= 0 ? "+" : ""}
            {change} since {scores.length} answers ago
          </span>
        )}
      </div>
      {scores.length < 2 ? (
        <p className="font-body text-[14px] text-muted py-6">Two answers and your trend line shows up here.</p>
      ) : (
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto overflow-visible text-ember" role="img" aria-label={`Last ${scores.length} scores, from ${first} to ${last}`}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={left} x2={w} y1={yOf(t)} y2={yOf(t)} className="stroke-line" strokeDasharray="2 4" />
              <text x={left - 6} y={yOf(t) + 3.5} textAnchor="end" className="fill-muted font-mono text-[10px]">
                {t}
              </text>
            </g>
          ))}
          <motion.path
            d={line}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease: EASE }}
          />
          {pts.map((p, i) => (
            <motion.circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={i === pts.length - 1 ? 5 : 3}
              fill="currentColor"
              className="stroke-card"
              strokeWidth="2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 + i * 0.07 }}
            >
              <title>{scores[i]}</title>
            </motion.circle>
          ))}
        </svg>
      )}
      <button type="button" onClick={onOpenProgress} className={`${btn.quiet} self-start -ml-3 mt-auto`}>
        All charts
        <ArrowRight size={14} />
      </button>
    </Card>
  );
}

/* ---------- Milestones ---------- */

export function Milestones({ items }) {
  const earned = items.filter((m) => m.done).length;
  return (
    <section aria-labelledby="ms-title" className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-2">
        <h2 id="ms-title" className="font-serif text-[30px] leading-none text-fg">Milestones</h2>
        <span className="font-mono text-[12px] text-muted">
          {earned} of {items.length} earned
        </span>
      </div>
      <div className="-mx-5 px-5 sm:mx-0 sm:px-0 flex gap-3 overflow-x-auto pb-2 snap-x [scrollbar-width:thin]">
        {items.map((m, i) => (
          <motion.div
            key={m.key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.05 }}
            className={`snap-start shrink-0 w-[150px] rounded-[22px] border p-4 flex flex-col gap-3 ${
              m.done ? "bg-card border-line" : "border-dashed border-line"
            }`}
          >
            <span
              className={`w-11 h-11 rounded-full grid place-items-center ${
                m.done ? "bg-sun text-ink" : "bg-card-2 text-muted"
              }`}
            >
              {m.done ? <Award size={20} /> : <Target size={18} />}
            </span>
            <div>
              <p className={`font-label text-[14px] font-medium ${m.done ? "text-fg" : "text-muted"}`}>{m.name}</p>
              <p className="mt-0.5 font-body text-[12px] leading-snug text-muted">{m.note}</p>
            </div>
            {!m.done && (
              <div className="h-1 rounded-full bg-card-2 overflow-hidden mt-auto">
                <div className="h-full bg-ember rounded-full" style={{ width: `${Math.round(m.progress * 100)}%` }} />
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Phrase bank ---------- */

export function PhraseBank({ phrases }) {
  const [copied, setCopied] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const list = showAll ? phrases : phrases.slice(0, 4);

  const copy = async (text, i) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(i);
      setTimeout(() => setCopied(null), 1400);
    } catch {
      // Clipboard blocked: nothing to do.
    }
  };

  return (
    <Card className="p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="w-9 h-9 rounded-full bg-sun/30 dark:bg-sun/15 text-[#8a5a00] dark:text-sun grid place-items-center">
          <Sparkles size={16} />
        </span>
        <div>
          <h2 className="font-serif text-[24px] leading-none text-fg">Phrase bank</h2>
          <p className="font-mono text-[11px] text-muted mt-1">Better lines from your feedback</p>
        </div>
      </div>
      {phrases.length === 0 ? (
        <p className="font-body text-[13.5px] text-muted">
          Open any result and its &ldquo;Say it better&rdquo; lines get collected here, so you can reuse them.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {list.map((p, i) => (
              <motion.li
                key={p.text}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="group rounded-2xl bg-card-2/60 px-4 py-3 flex items-start gap-3"
              >
                <p className="flex-1 font-body text-[13.5px] leading-relaxed text-fg">{p.text}</p>
                <button
                  type="button"
                  onClick={() => copy(p.text, i)}
                  aria-label="Copy phrase"
                  className="shrink-0 w-7 h-7 rounded-full grid place-items-center text-muted hover:text-fg hover:bg-card transition-colors"
                >
                  {copied === i ? <Check size={14} className="text-sage dark:text-[#7fc4a8]" /> : <Copy size={13} />}
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
      {phrases.length > 4 && (
        <button type="button" onClick={() => setShowAll((v) => !v)} className={`${btn.quiet} self-start -ml-3`}>
          {showAll ? "Show less" : `Show all ${phrases.length}`}
        </button>
      )}
    </Card>
  );
}

/* ---------- Getting started ---------- */

export function GettingStarted({ steps, onDismiss, onAction }) {
  const done = steps.filter((s) => s.done).length;
  return (
    <Card className="relative p-5 sm:p-7 grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6 items-center overflow-hidden">
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Hide getting started"
        className="absolute top-4 right-4 w-8 h-8 rounded-full grid place-items-center text-muted hover:text-fg hover:bg-card-2"
      >
        <X size={16} />
      </button>
      <div className="flex md:flex-col items-center gap-4">
        <Mascot mood="wave" size={84} />
        <span className="font-mono text-[12px] text-muted">
          {done}/{steps.length} done
        </span>
      </div>
      <div className="flex flex-col gap-4">
        <div>
          <h2 className="font-serif text-[30px] leading-none text-fg">Getting started</h2>
          <p className="mt-2 font-body text-[14px] text-muted">Four small steps to make speaking a habit.</p>
        </div>
        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {steps.map((s, i) => (
            <li key={s.key}>
              <button
                type="button"
                disabled={s.done || !s.action}
                onClick={() => onAction(s.action)}
                className={`w-full text-left rounded-2xl px-4 py-3 flex items-center gap-3 border transition-colors ${
                  s.done ? "border-transparent bg-sage-soft/60 dark:bg-sage/15" : "border-line hover:bg-card-2"
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-full grid place-items-center shrink-0 font-mono text-[12px] ${
                    s.done ? "bg-sage text-white dark:bg-[#7fc4a8] dark:text-ink" : "bg-card-2 text-muted"
                  }`}
                >
                  {s.done ? <Check size={14} strokeWidth={3} /> : i + 1}
                </span>
                <span className={`font-body text-[14px] ${s.done ? "text-muted line-through" : "text-fg"}`}>{s.label}</span>
                {!s.done && s.action === "guides" && <BookOpen size={15} className="ml-auto text-muted" />}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </Card>
  );
}
