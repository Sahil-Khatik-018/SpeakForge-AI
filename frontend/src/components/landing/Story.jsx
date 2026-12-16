import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Eyebrow } from "./Reveal";

const SCENARIOS = [
  "Tell me about yourself",
  "Why should we hire you?",
  "Explain your final-year project",
  "Walk us through your resume",
  "Give a 60-second stand-up update",
  "Describe a time you failed",
  "Pitch your idea to the panel",
  "Handle an unhappy client",
];

export function Marquee() {
  const row = [...SCENARIOS, ...SCENARIOS];
  return (
    <div className="relative border-y border-line py-5 overflow-hidden bg-page" aria-label="Example practice questions">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-page to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-page to-transparent z-10" />
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {row.map((q, i) => (
          <span key={i} className="flex items-center gap-6 pr-6 font-serif italic text-[22px] sm:text-[26px] text-fg whitespace-nowrap">
            &ldquo;{q}&rdquo;
            <span className="w-2 h-2 rotate-45 bg-ember" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* Each token: [text, kind] — kind "filler" gets struck through as you scroll past. */
const LINES = [
  [["You", 0], ["know", 0], ["the", 0], ["answer.", 0], ["You've", 0], ["practised", 0], ["it", 0], ["in", 0], ["your", 0], ["head", 0], ["a", 0], ["hundred", 0], ["times.", 0]],
  [["Then", 0], ["the", 0], ["interviewer", 0], ["looks", 0], ["up,", 0], ["and", 0], ["it", 0], ["comes", 0], ["out", 0], ["as", 0]],
  [["“um,", 1], ["so", 1], ["basically,", 1], ["like…”", 1]],
  [["That", 0], ["gap", 0], ["isn't", 0], ["about", 0], ["English.", 0], ["It's", 0], ["about", 0], ["reps.", 2]],
];

function Word({ text, kind, progress, start, end }) {
  const opacity = useTransform(progress, [start, end], [0.14, 1]);
  const strike = useTransform(progress, [end, Math.min(1, end + 0.06)], ["0%", "100%"]);
  return (
    <motion.span style={{ opacity }} className="relative inline-block mr-[0.24em]">
      <span className={kind === 1 ? "italic text-ember" : kind === 2 ? "italic text-ember" : ""}>{text}</span>
      {kind === 1 && (
        <motion.span
          style={{ width: strike }}
          className="absolute left-0 top-[55%] h-[3px] bg-fg rounded-full"
          aria-hidden="true"
        />
      )}
    </motion.span>
  );
}

export function ProblemText() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.45"] });
  const words = LINES.flat();
  const total = words.length;
  let index = 0;

  return (
    <section ref={ref} className="max-w-5xl mx-auto px-5 sm:px-8 py-28 sm:py-40">
      <Eyebrow>The real problem</Eyebrow>
      <p className="mt-8 font-serif text-fg text-[34px] leading-[1.15] sm:text-[52px] lg:text-[60px] tracking-[-0.01em]">
        {LINES.map((line, li) => (
          <span key={li} className="block">
            {line.map(([text, kind]) => {
              const i = index++;
              const start = i / total;
              const end = start + 1 / total;
              return <Word key={i} text={text} kind={kind} progress={scrollYProgress} start={start} end={end} />;
            })}
          </span>
        ))}
      </p>
    </section>
  );
}
