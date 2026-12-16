import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, Mic } from "lucide-react";
import Mascot from "../brand/Mascot";
import { EASE } from "./ease";

const MOMENTS = [
  "HR round.",
  "placement interview.",
  "client call.",
  "college viva.",
  "team stand-up.",
  "first salary talk.",
];

function RotatingMoment() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % MOMENTS.length), 2400);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="relative inline-flex overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.em
          key={MOMENTS[i]}
          initial={{ y: "100%", opacity: 0, filter: "blur(6px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-100%", opacity: 0, filter: "blur(6px)" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="inline-block text-ember whitespace-nowrap"
        >
          {MOMENTS[i]}
        </motion.em>
      </AnimatePresence>
    </span>
  );
}

const BAR_COUNT = 38;

function LiveWave() {
  return (
    <div className="flex items-center justify-center gap-[3px] h-14" aria-hidden="true">
      {Array.from({ length: BAR_COUNT }).map((_, i) => {
        const base = 0.25 + Math.abs(Math.sin(i * 0.55)) * 0.75;
        return (
          <motion.span
            key={i}
            className={`w-[3px] rounded-full ${i % 7 === 3 ? "bg-ember" : "bg-fg/70"}`}
            style={{ height: "100%", originY: 0.5 }}
            animate={{ scaleY: [base * 0.3, base, base * 0.5, base * 0.9, base * 0.3] }}
            transition={{ duration: 1.6 + (i % 5) * 0.18, repeat: Infinity, ease: "easeInOut", delay: (i % 9) * 0.07 }}
          />
        );
      })}
    </div>
  );
}

function Chip({ children, className = "", style, delay = 0 }) {
  return (
    <motion.div
      style={style}
      initial={{ opacity: 0, scale: 0.85, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.8, delay, ease: EASE }}
      className={`absolute hidden sm:block ${className}`}
    >
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4 + delay, repeat: Infinity, ease: "easeInOut" }}
        className="rounded-2xl bg-page border border-line px-4 py-3 shadow-[0_18px_40px_-22px_rgba(22,19,15,0.45)] text-left"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export default function Hero({ onGetStarted, onJump }) {
  const stageRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start end", "end start"] });
  const slow = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const fast = useTransform(scrollYProgress, [0, 1], [90, -90]);
  const tilt = useTransform(scrollYProgress, [0, 0.5], [6, 0]);

  return (
    <section id="top" className="relative pt-32 sm:pt-40 pb-16 overflow-hidden">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 text-center flex flex-col items-center">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-card/70 pl-1.5 pr-3.5 py-1.5 font-label text-[13px] text-muted"
        >
          <span className="rounded-full bg-ember text-ink px-2 py-0.5 text-[11px] font-semibold">New</span>
          Two-minute speaking drills, every day
        </motion.span>

        <h1 className="mt-7 font-serif text-fg text-[44px] leading-[1.02] sm:text-[72px] lg:text-[96px] tracking-[-0.02em] max-w-[14ch] sm:max-w-none">
          <motion.span
            className="block"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.15, ease: EASE }}
          >
            Speak like you mean it
          </motion.span>
          <motion.span
            className="block"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.28, ease: EASE }}
          >
            in your <RotatingMoment />
          </motion.span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.45, ease: EASE }}
          className="mt-6 max-w-[54ch] font-body text-[17px] sm:text-[19px] leading-[1.6] text-muted"
        >
          You already know the answer. SpeakForge helps you say it out loud. Answer
          a real question, see exactly where you said &ldquo;basically&rdquo;, paused
          too long or rushed, then say it again, better.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.6, ease: EASE }}
          className="mt-9 flex flex-col sm:flex-row items-center gap-3"
        >
          <motion.button
            type="button"
            onClick={onGetStarted}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="group inline-flex items-center gap-2.5 h-14 pl-3 pr-7 rounded-full bg-invert text-on-invert font-label text-[16px]"
          >
            <span className="w-9 h-9 rounded-full bg-ember text-ink grid place-items-center transition-transform group-hover:scale-110">
              <Mic size={18} />
            </span>
            Start your first drill
          </motion.button>
          <button
            type="button"
            onClick={() => onJump("#how")}
            className="group inline-flex items-center gap-2 h-14 px-6 rounded-full font-label text-[16px] text-fg hover:bg-card-2 transition-colors"
          >
            See how it works
            <ArrowDown size={16} className="transition-transform group-hover:translate-y-0.5" />
          </button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.9 }}
          className="mt-5 font-label text-[13px] text-muted"
        >
          Free to start · Sign in with Google · Your voice recording is never saved
        </motion.p>
      </div>

      {/* Stage */}
      <motion.div
        ref={stageRef}
        style={{ rotateX: tilt, transformPerspective: 1200 }}
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, delay: 0.5, ease: EASE }}
        className="relative max-w-5xl mx-auto mt-16 px-5 sm:px-8"
      >
        <div className="grain relative rounded-[32px] bg-card border border-line overflow-hidden px-6 pt-10 pb-8 sm:px-12 sm:pt-14">
          <div className="absolute top-5 left-6 right-6 flex items-center justify-between font-mono text-[12px] text-muted">
            <span className="inline-flex items-center gap-2">
              <span className="relative flex w-2 h-2">
                <span className="absolute inset-0 rounded-full bg-ember animate-ping opacity-60" />
                <span className="relative w-2 h-2 rounded-full bg-ember" />
              </span>
              Recording
            </span>
            <span>00:47 / 02:00</span>
          </div>

          <div className="flex flex-col items-center gap-4 pt-4">
            <div className="max-w-md rounded-2xl rounded-bl-md bg-page border border-line px-5 py-3 font-serif text-[22px] sm:text-[26px] leading-tight text-fg">
              &ldquo;Walk me through a project you&apos;re proud of.&rdquo;
            </div>
            <Mascot mood="listening" size={150} />
            <div className="w-full max-w-xl">
              <LiveWave />
            </div>
            <p className="max-w-xl font-body text-[15px] text-muted leading-relaxed">
              &ldquo;So, <span className="line-through decoration-ember decoration-2 text-fg/50">basically</span> I built a
              placement tracker for our college, and <span className="line-through decoration-ember decoration-2 text-fg/50">like</span> 300 students
              used it in the first week…&rdquo;
            </p>
          </div>
        </div>

        <Chip style={{ y: slow }} delay={1.1} className="-left-2 lg:-left-10 top-24">
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Clarity</p>
          <p className="font-serif text-[34px] leading-none text-fg mt-1">
            86<span className="text-[16px] text-muted">/100</span>
          </p>
        </Chip>
        <Chip style={{ y: fast }} delay={1.3} className="-right-2 lg:-right-12 top-16">
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Filler words</p>
          <div className="mt-2 flex gap-1.5">
            <span className="rounded-full bg-ember-soft text-ember-deep px-2.5 py-0.5 font-label text-[12px]">basically ×1</span>
            <span className="rounded-full bg-ember-soft text-ember-deep px-2.5 py-0.5 font-label text-[12px]">like ×1</span>
          </div>
        </Chip>
        <Chip style={{ y: fast }} delay={1.5} className="-left-4 lg:-left-16 bottom-16">
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Pace</p>
          <p className="font-label text-[15px] text-fg mt-1">
            138 words/min <span className="text-success">· steady</span>
          </p>
        </Chip>
        <Chip style={{ y: slow }} delay={1.7} className="-right-4 lg:-right-14 bottom-24 max-w-[230px]">
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Say it better</p>
          <p className="font-body text-[14px] text-fg mt-1 leading-snug">
            &ldquo;I built a placement tracker that 300 students used in week one.&rdquo;
          </p>
        </Chip>
      </motion.div>
    </section>
  );
}
