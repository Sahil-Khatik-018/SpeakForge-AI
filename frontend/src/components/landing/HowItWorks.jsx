import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Mascot from "../brand/Mascot";
import { Eyebrow } from "./Reveal";
import { EASE } from "./ease";

const STEPS = [
  {
    n: "01",
    title: "Pick a question",
    body: "Real interview and workplace prompts, from “introduce yourself” to full roleplays. New levels open as you practise.",
  },
  {
    n: "02",
    title: "Say it out loud",
    body: "Hit record and answer for up to two minutes. No script, no retakes in your head. Just talk, like you would in the room.",
  },
  {
    n: "03",
    title: "See what really happened",
    body: "Scores for clarity, grammar, vocabulary and fluency, every filler word you used, and how fast you spoke.",
  },
  {
    n: "04",
    title: "Say it better",
    body: "Get a sharper version of your own answer, then try again while it's fresh. That second attempt is where confidence comes from.",
  },
];

function PickScreen() {
  const cards = [
    { level: "Easy", q: "Tell me about yourself.", r: -8, x: -40 },
    { level: "Hard", q: "Why should we pick you over others?", r: 7, x: 40 },
    { level: "Medium", q: "Explain your final-year project to a non-tech person.", r: 0, x: 0 },
  ];
  return (
    <div className="relative h-full grid place-items-center">
      {cards.map((c, i) => (
        <motion.div
          key={c.level}
          initial={{ opacity: 0, y: 40, rotate: 0 }}
          animate={{ opacity: 1, y: i === 2 ? 0 : 14, rotate: c.r, x: c.x }}
          transition={{ duration: 0.7, delay: i * 0.08, ease: EASE }}
          className={`absolute w-[78%] max-w-[300px] rounded-2xl border p-5 ${
            i === 2 ? "bg-page border-ember z-10 shadow-[0_24px_50px_-28px_rgba(232,85,42,0.7)]" : "bg-card-2 border-line"
          }`}
        >
          <span className={`inline-block rounded-full px-2.5 py-0.5 font-label text-[11px] ${i === 2 ? "bg-ember text-ink" : "bg-page text-muted"}`}>
            {c.level}
          </span>
          <p className="mt-3 font-serif text-[22px] leading-tight text-fg">{c.q}</p>
        </motion.div>
      ))}
    </div>
  );
}

function SpeakScreen() {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-4">
      <Mascot mood="listening" size={120} />
      <div className="flex items-center gap-[3px] h-12" aria-hidden="true">
        {Array.from({ length: 26 }).map((_, i) => (
          <motion.span
            key={i}
            className="w-[3px] h-full rounded-full bg-ember"
            animate={{ scaleY: [0.2, 0.4 + ((i * 37) % 60) / 100, 0.3, 0.9, 0.2] }}
            transition={{ duration: 1.3 + (i % 4) * 0.2, repeat: Infinity, delay: (i % 6) * 0.08 }}
          />
        ))}
      </div>
      <span className="font-mono text-[14px] text-muted">01:12</span>
    </div>
  );
}

const PILLARS = [
  ["Clarity", 86],
  ["Grammar", 78],
  ["Vocabulary", 71],
  ["Fluency", 80],
];

function FeedbackScreen() {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="h-full flex flex-col sm:flex-row items-center justify-center gap-8 px-2">
      <div className="relative w-[132px] h-[132px] shrink-0">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" strokeWidth="9" className="stroke-line" />
          <motion.circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            strokeWidth="9"
            strokeLinecap="round"
            className="stroke-ember"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: c * (1 - 0.82) }}
            transition={{ duration: 1.4, ease: EASE }}
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="font-serif text-[44px] leading-none text-fg">82</p>
            <p className="font-mono text-[11px] text-muted">overall</p>
          </div>
        </div>
      </div>
      <div className="w-full max-w-[240px] flex flex-col gap-3">
        {PILLARS.map(([label, v], i) => (
          <div key={label}>
            <div className="flex justify-between font-label text-[13px] text-fg">
              <span>{label}</span>
              <span className="font-mono text-muted">{v}</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-line overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-fg"
                initial={{ width: 0 }}
                animate={{ width: `${v}%` }}
                transition={{ duration: 1, delay: 0.2 + i * 0.1, ease: EASE }}
              />
            </div>
          </div>
        ))}
        <p className="font-label text-[12px] text-muted">
          Fillers: <span className="text-ember-deep dark:text-ember">basically ×2, like ×1</span>
        </p>
      </div>
    </div>
  );
}

function BetterScreen() {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-5 px-4">
      <Mascot mood="happy" size={96} />
      <div className="w-full max-w-[340px] flex flex-col gap-3">
        <motion.p
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="rounded-2xl bg-card-2 px-4 py-3 font-body text-[14px] text-muted line-through decoration-ember/70"
        >
          “I was kind of like handling the backend part, basically.”
        </motion.p>
        <motion.p
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
          className="rounded-2xl bg-page border border-ember px-4 py-3 font-body text-[15px] text-fg"
        >
          “I owned the backend.”
        </motion.p>
      </div>
    </div>
  );
}

const SCREENS = [PickScreen, SpeakScreen, FeedbackScreen, BetterScreen];

export default function HowItWorks() {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = Math.min(STEPS.length - 1, Math.max(0, Math.floor(v * STEPS.length)));
    if (next !== active) setActive(next);
  });

  const Screen = SCREENS[active];

  return (
    <section id="how" ref={ref} className="relative" style={{ height: `${STEPS.length * 85 + 40}vh` }}>
      <div className="sticky top-0 h-[100svh] flex items-center">
        <div className="max-w-6xl w-full mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-16 items-center">
          <div>
            <Eyebrow>How it works</Eyebrow>
            <h2 className="mt-4 font-serif text-fg text-[38px] sm:text-[56px] leading-[1.02] tracking-[-0.01em]">
              Four steps. <em className="text-ember">Two minutes.</em>
            </h2>
            <ol className="mt-6 lg:mt-10 flex flex-col">
              {STEPS.map((s, i) => {
                const on = i === active;
                return (
                  <li key={s.n} className="border-t border-line py-3 lg:py-5">
                    <div className="flex items-baseline gap-4">
                      <span className={`font-mono text-[13px] transition-colors duration-500 ${on ? "text-ember" : "text-muted"}`}>{s.n}</span>
                      <div className="flex-1">
                        <h3 className={`font-sans text-[18px] sm:text-[22px] font-medium tracking-[-0.02em] transition-colors duration-500 ${on ? "text-fg" : "text-muted"}`}>
                          {s.title}
                        </h3>
                        <motion.div
                          initial={false}
                          animate={{ height: on ? "auto" : 0, opacity: on ? 1 : 0 }}
                          transition={{ duration: 0.5, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <p className="pt-2 font-body text-[15px] leading-relaxed text-muted max-w-[46ch] hidden sm:block">{s.body}</p>
                        </motion.div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="grain relative h-[300px] sm:h-[420px] lg:h-[520px] rounded-[32px] bg-card border border-line overflow-hidden">
            <div className="absolute top-4 left-5 flex gap-1.5" aria-hidden="true">
              {STEPS.map((s, i) => (
                <span key={s.n} className="h-1 w-8 rounded-full bg-line overflow-hidden">
                  <motion.span
                    className="block h-full bg-ember"
                    initial={false}
                    animate={{ width: i <= active ? "100%" : "0%" }}
                    transition={{ duration: 0.5, ease: EASE }}
                  />
                </span>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -24, filter: "blur(6px)" }}
                transition={{ duration: 0.45, ease: EASE }}
                className="absolute inset-0 pt-8"
              >
                <Screen />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
