import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Mascot from "../brand/Mascot";
import { MASCOT_NAME } from "../brand/mascotName";
import { Eyebrow, Reveal } from "./Reveal";
import { EASE } from "./ease";

const MOODS = [
  { mood: "wave", chip: "Says hi", where: "When you open the app", line: "Hi! One question today. Ready?" },
  { mood: "listening", chip: "Listens", where: "While you record", line: "Go on, I'm listening…" },
  { mood: "thinking", chip: "Thinks", where: "While your answer is checked", line: "Hmm, counting those “basically”s…" },
  { mood: "happy", chip: "Celebrates", where: "When you score well", line: "That one was really good." },
  { mood: "cheer", chip: "Cheers you on", where: "When a score is low", line: "Warm-up done. Next one's better." },
  { mood: "sleepy", chip: "Naps", where: "When you're done for the day", line: "See you tomorrow. Keep the spark." },
];

export default function MeetMascot() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const current = MOODS[index];

  useEffect(() => {
    if (paused || reduce) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % MOODS.length), 3200);
    return () => clearInterval(id);
  }, [paused, reduce]);

  return (
    <section id="meet" className="max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-32">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        <Reveal className="order-2 lg:order-1 flex flex-col gap-6">
          <Eyebrow>Meet {MASCOT_NAME}</Eyebrow>
          <h2 className="font-serif text-[44px] sm:text-[64px] leading-[0.98] tracking-[-0.02em] text-fg">
            A little spark that <em className="text-ember">makes you talk.</em>
          </h2>
          <p className="font-body text-[17px] leading-relaxed text-muted max-w-[46ch]">
            {MASCOT_NAME} comes from &ldquo;bolo&rdquo;, which means <em>speak</em>. It&apos;s the spark from the forge, and its only job
            is to get you saying your answer out loud. It listens while you talk, cheers when you do well, and nudges you when you
            don&apos;t.
          </p>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label={`${MASCOT_NAME}'s moods`}>
            {MOODS.map((m, i) => {
              const active = i === index;
              return (
                <button
                  key={m.mood}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setIndex(i);
                    setPaused(true);
                  }}
                  className={`relative h-10 px-4 rounded-full font-label text-[14px] transition-colors ${
                    active ? "text-ink" : "text-muted hover:text-fg border border-line"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mood-chip"
                      className="absolute inset-0 rounded-full bg-ember"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{m.chip}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.p
              key={current.mood}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35 }}
              className="font-mono text-[12.5px] text-muted"
            >
              <span className="text-ember">→</span> {current.where}
            </motion.p>
          </AnimatePresence>
        </Reveal>

        <Reveal delay={0.1} className="order-1 lg:order-2">
          <div
            className="relative aspect-square max-w-[460px] mx-auto rounded-full bg-card border border-line grid place-items-center"
            onMouseEnter={() => setPaused(true)}
          >
            <div className="absolute inset-[9%] rounded-full border border-dashed border-line" aria-hidden="true" />
            <motion.div
              className="absolute inset-[22%] rounded-full bg-ember-soft/70 dark:bg-ember/10"
              animate={reduce ? undefined : { scale: [1, 1.05, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              aria-hidden="true"
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={current.mood}
                initial={{ opacity: 0, scale: 0.85, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -6 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="absolute top-[8%] left-1/2 -translate-x-1/2 z-10"
              >
                <div className="relative whitespace-nowrap rounded-2xl bg-ink text-paper dark:bg-paper dark:text-ink px-4 py-2.5 font-body text-[14px] shadow-lg">
                  {current.line}
                  <span className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-3 h-3 rotate-45 bg-ink dark:bg-paper" aria-hidden="true" />
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="relative mt-10">
              <Mascot mood={current.mood} size={200} followCursor title={`${MASCOT_NAME}, ${current.chip.toLowerCase()}`} />
            </div>

            <span className="absolute bottom-[7%] font-mono text-[11.5px] uppercase tracking-[0.14em] text-muted">
              {String(index + 1).padStart(2, "0")} / {String(MOODS.length).padStart(2, "0")}
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
