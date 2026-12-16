import { useEffect, useRef, useState } from "react";
import { motion, useInView, useScroll, useTransform } from "motion/react";
import { ArrowRight, Download, Lock, MicOff, ShieldCheck, Star } from "lucide-react";
import Mascot from "../brand/Mascot";
import Wordmark from "../brand/Wordmark";
import { Eyebrow, Reveal, SplitWords } from "./Reveal";
import { EASE } from "./ease";
import { getPublicReviews } from "../../services/review.service";

/* ------------------------------------------------------------------ */
/* Feedback bento                                                      */
/* ------------------------------------------------------------------ */

const TRANSCRIPT = [
  ["So", false], ["basically,", true], ["I", false], ["led", false], ["a", false], ["team", false], ["of", false],
  ["four", false], ["for", false], ["our", false], ["hackathon", false], ["and,", false], ["um,", true], ["we", false],
  ["actually", true], ["finished", false], ["second", false], ["out", false], ["of", false], ["sixty", false],
  ["teams.", false], ["Like,", true], ["the", false], ["judges", false], ["liked", false], ["the", false], ["demo.", false],
];

function FillerCard() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });
  let fillerIndex = 0;
  return (
    <div ref={ref} className="grain h-full rounded-[28px] bg-card border border-line p-7 sm:p-9 flex flex-col justify-between gap-8">
      <div>
        <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-muted">Filler words</p>
        <h3 className="mt-3 font-serif text-[34px] sm:text-[40px] leading-[1.05] text-fg">
          Every “um” and “basically”, <em className="text-ember">caught.</em>
        </h3>
      </div>
      <p className="font-body text-[17px] sm:text-[19px] leading-[1.8] text-fg">
        {TRANSCRIPT.map(([w, filler], i) => {
          if (!filler) return <span key={i}>{w} </span>;
          const d = 0.4 + fillerIndex++ * 0.35;
          return (
            <span key={i} className="relative inline-block mr-[0.3em]">
              <motion.span
                className="absolute -inset-x-1 inset-y-0.5 rounded-md bg-ember-soft dark:bg-ember/25"
                initial={{ scaleX: 0 }}
                animate={inView ? { scaleX: 1 } : {}}
                transition={{ duration: 0.5, delay: d, ease: EASE }}
                style={{ originX: 0 }}
              />
              <span className="relative text-ember-deep dark:text-ember">{w}</span>
            </span>
          );
        })}
      </p>
      <div className="flex flex-wrap gap-2">
        {["basically ×1", "um ×1", "actually ×1", "like ×1"].map((t, i) => (
          <motion.span
            key={t}
            initial={{ opacity: 0, y: 8 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 1.8 + i * 0.1, duration: 0.5, ease: EASE }}
            className="rounded-full border border-line bg-page px-3 py-1 font-label text-[13px] text-fg"
          >
            {t}
          </motion.span>
        ))}
      </div>
    </div>
  );
}

function PaceCard() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });
  return (
    <div ref={ref} className="grain h-full rounded-[28px] bg-card border border-line p-7 flex flex-col gap-5">
      <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-muted">Pace</p>
      <div className="relative mx-auto w-[220px] h-[120px]">
        <svg viewBox="0 0 220 120" className="w-full h-full" aria-hidden="true">
          <path d="M20 110a90 90 0 0 1 180 0" fill="none" strokeWidth="14" strokeLinecap="round" className="stroke-line" />
          <path d="M80 26a90 90 0 0 1 60 0" fill="none" strokeWidth="14" className="stroke-sage/70" />
        </svg>
        <motion.div
          className="absolute left-1/2 bottom-[10px] w-[3px] h-[82px] -ml-[1.5px] rounded-full bg-fg"
          style={{ originY: 1 }}
          initial={{ rotate: -80 }}
          animate={inView ? { rotate: [-80, 30, -5, 8] } : {}}
          transition={{ duration: 1.8, ease: EASE }}
        />
        <span className="absolute left-1/2 bottom-[4px] -ml-2 w-4 h-4 rounded-full bg-ember" />
      </div>
      <div className="flex justify-between font-label text-[12px] text-muted px-2">
        <span>Too slow</span>
        <span className="text-fg">Steady</span>
        <span>Rushed</span>
      </div>
      <p className="font-body text-[15px] text-muted leading-relaxed">
        Words per minute from your actual audio, so you know if nerves are speeding you up.
      </p>
    </div>
  );
}

function PauseCard() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });
  const segs = [14, 9, 22, 6, 18, 11, 20];
  const pauses = [1, 3];
  return (
    <div ref={ref} className="grain h-full rounded-[28px] bg-card border border-line p-7 flex flex-col gap-5">
      <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-muted">Long pauses</p>
      <div className="flex items-center gap-1 h-10" aria-hidden="true">
        {segs.map((w, i) => (
          <motion.span
            key={i}
            initial={{ scaleX: 0 }}
            animate={inView ? { scaleX: 1 } : {}}
            transition={{ delay: i * 0.12, duration: 0.5, ease: EASE }}
            style={{ flexGrow: w, originX: 0 }}
            className={`h-full rounded-md ${pauses.includes(i) ? "bg-[repeating-linear-gradient(135deg,var(--color-ember)_0_4px,transparent_4px_8px)] border border-ember" : "bg-fg/80"}`}
          />
        ))}
      </div>
      <p className="font-body text-[15px] text-muted leading-relaxed">
        We mark every silence over 1.5 seconds. Two is thinking. Six is a habit worth fixing.
      </p>
    </div>
  );
}

function ScoreCard() {
  return (
    <div className="relative h-full rounded-[28px] bg-ink text-paper p-7 sm:p-9 flex flex-col justify-between gap-6 overflow-hidden">
      <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-paper/60">Four scores, one honest note</p>
      <div className="grid grid-cols-2 gap-x-6 gap-y-4">
        {[["Clarity", 86], ["Grammar", 78], ["Vocabulary", 71], ["Fluency", 80]].map(([k, v]) => (
          <div key={k} className="border-t border-paper/15 pt-3">
            <p className="font-label text-[13px] text-paper/60">{k}</p>
            <p className="font-serif text-[40px] leading-none mt-1">{v}</p>
          </div>
        ))}
      </div>
      <p className="font-serif italic text-[20px] leading-snug text-paper/90">
        “Clear structure and a strong result. Lead with the outcome, and drop the ‘basically’ at the start.”
      </p>
    </div>
  );
}

export function FeedbackBento() {
  return (
    <section id="feedback" className="max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-32">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
        <div>
          <Eyebrow>The feedback</Eyebrow>
          <h2 className="mt-4 font-serif text-fg text-[40px] sm:text-[60px] leading-[1.02] tracking-[-0.01em] max-w-[16ch]">
            <SplitWords text="Feedback a good mentor would give you." />
          </h2>
        </div>
        <Reveal>
          <p className="font-body text-[17px] text-muted max-w-[40ch] leading-relaxed">
            Not a vague “great job!”. Specific notes on what you said, how you said it, and what to change next time.
          </p>
        </Reveal>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Reveal className="md:col-span-4">
          <FillerCard />
        </Reveal>
        <Reveal className="md:col-span-2" delay={0.1}>
          <PaceCard />
        </Reveal>
        <Reveal className="md:col-span-2" delay={0.05}>
          <PauseCard />
        </Reveal>
        <Reveal className="md:col-span-4" delay={0.1}>
          <ScoreCard />
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Levels + streak                                                     */
/* ------------------------------------------------------------------ */

const LEVELS = [
  { name: "Easy", note: "Warm-up questions about you", x: 60, y: 250 },
  { name: "Medium", note: "Explain, compare, convince", x: 300, y: 120 },
  { name: "Hard", note: "Pressure questions, tight answers", x: 560, y: 210 },
  { name: "Roleplay", note: "Full scenes: HR, clients, panels", x: 820, y: 70 },
];

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

export function Levels() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "center 0.45"] });
  const draw = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const streakRef = useRef(null);
  const streakIn = useInView(streakRef, { once: true, margin: "-20% 0px" });

  return (
    <section id="levels" className="py-24 sm:py-32 bg-card-2/60 border-y border-line">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <Eyebrow>Levels and streaks</Eyebrow>
        <h2 className="mt-4 font-serif text-fg text-[40px] sm:text-[60px] leading-[1.02] tracking-[-0.01em] max-w-[18ch]">
          <SplitWords text="Start easy. Earn the hard questions." />
        </h2>

        <div ref={ref} className="relative mt-14 hidden md:block">
          <svg viewBox="0 0 900 300" className="w-full h-auto overflow-visible" aria-hidden="true">
            <path
              d="M60 250C160 250 200 120 300 120S460 210 560 210 720 70 820 70"
              fill="none"
              strokeWidth="3"
              strokeDasharray="2 10"
              strokeLinecap="round"
              className="stroke-line"
            />
            <motion.path
              d="M60 250C160 250 200 120 300 120S460 210 560 210 720 70 820 70"
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              className="stroke-ember"
              style={{ pathLength: draw }}
            />
          </svg>
          {LEVELS.map((l, i) => (
            <LevelNode key={l.name} level={l} index={i} progress={draw} />
          ))}
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-3 md:hidden">
          {LEVELS.map((l, i) => (
            <Reveal key={l.name} delay={i * 0.06}>
              <li className="flex items-center gap-4 rounded-2xl bg-page border border-line p-4">
                <span className="w-10 h-10 rounded-full bg-ember text-ink grid place-items-center font-mono text-[13px]">{i + 1}</span>
                <div>
                  <p className="font-sans font-medium text-fg">{l.name}</p>
                  <p className="font-body text-[14px] text-muted">{l.note}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>

        <div ref={streakRef} className="mt-16 grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-8 items-center rounded-[28px] bg-page border border-line p-7 sm:p-10">
          <div>
            <h3 className="font-serif text-[32px] sm:text-[40px] leading-[1.05] text-fg">
              Keep the <em className="text-ember">spark</em> alive.
            </h3>
            <p className="mt-3 font-body text-[16px] text-muted max-w-[48ch] leading-relaxed">
              One drill a day keeps your streak going. Miss a day and it starts again from one. Small, daily reps beat a
              panicked night before the interview.
            </p>
            <div className="mt-6 flex gap-2 sm:gap-3">
              {DAYS.map((d, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <motion.div
                    initial={{ scale: 0.6, opacity: 0.3 }}
                    animate={streakIn ? { scale: 1, opacity: 1 } : {}}
                    transition={{ delay: 0.2 + i * 0.12, type: "spring", stiffness: 300, damping: 15 }}
                    className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full grid place-items-center ${i < 5 ? "bg-ember" : "bg-card-2 border border-line"}`}
                  >
                    {i < 5 && (
                      <svg viewBox="0 0 120 140" className="w-4 h-5" aria-hidden="true">
                        <path d="M60 6C67 27 98 46 98 86c0 26-17 44-38 44S22 112 22 86c0-20 12-30 20-42 2 10 6 16 12 18-4-18-2-38 6-56Z" fill="#FFC857" />
                      </svg>
                    )}
                  </motion.div>
                  <span className="font-mono text-[11px] text-muted">{d}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="justify-self-center">
            <Mascot mood={streakIn ? "happy" : "idle"} size={130} />
          </div>
        </div>
      </div>
    </section>
  );
}

function LevelNode({ level, index, progress }) {
  const threshold = index / (LEVELS.length - 1);
  const scale = useTransform(progress, [Math.max(0, threshold - 0.08), threshold], [0.7, 1]);
  const lit = useTransform(progress, (v) => (v >= threshold - 0.01 ? 1 : 0));
  return (
    <motion.div
      className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center text-center"
      style={{ left: `${(level.x / 900) * 100}%`, top: `${(level.y / 300) * 100}%`, scale }}
    >
      <span className="relative w-14 h-14 rounded-full bg-page border-2 border-line grid place-items-center font-mono text-[14px] text-fg">
        <motion.span className="absolute inset-[-2px] rounded-full bg-ember" style={{ opacity: lit }} />
        <span className="relative">{String(index + 1).padStart(2, "0")}</span>
      </span>
      <span className="mt-3 font-sans font-medium text-[18px] text-fg">{level.name}</span>
      <span className="font-body text-[13px] text-muted max-w-[18ch]">{level.note}</span>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Privacy                                                             */
/* ------------------------------------------------------------------ */

const PROMISES = [
  { icon: MicOff, title: "Recordings aren't kept", body: "Your audio is transcribed in memory and thrown away. We only save the text and your scores." },
  { icon: Download, title: "Take your data anytime", body: "Download everything as a file, whenever you want, from your dashboard." },
  { icon: Lock, title: "Delete means delete", body: "Close your account and your sessions, transcripts and reviews go with it." },
  { icon: ShieldCheck, title: "Adults only", body: "SpeakForge is for people 18 and over, with clear consent before your first drill." },
];

export function Privacy() {
  return (
    <section id="privacy" className="bg-ink text-paper">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-32 grid grid-cols-1 lg:grid-cols-2 gap-14">
        <div>
          <span className="inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.14em] text-paper/60">
            <span className="w-1.5 h-1.5 rounded-full bg-ember" />
            Privacy
          </span>
          <h2 className="mt-4 font-serif text-[40px] sm:text-[60px] leading-[1.02] tracking-[-0.01em]">
            <SplitWords text="Your voice stays yours." />
          </h2>
          <Reveal>
            <p className="mt-6 font-body text-[17px] text-paper/70 max-w-[42ch] leading-relaxed">
              Practising out loud can feel exposed. So we built SpeakForge to keep as little as possible, and to let you take
              or remove the rest.
            </p>
          </Reveal>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-paper/10 rounded-[24px] overflow-hidden">
          {PROMISES.map(({ icon: Icon, title, body }, i) => (
            <Reveal as="li" key={title} delay={i * 0.06} className="bg-ink p-6 flex flex-col gap-3">
              <Icon size={22} className="text-ember" strokeWidth={1.7} />
              <p className="font-sans font-medium text-[17px]">{title}</p>
              <p className="font-body text-[14px] text-paper/60 leading-relaxed">{body}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Reviews (only real, approved reviews — hidden when there are none)  */
/* ------------------------------------------------------------------ */

export function Reviews() {
  const [reviews, setReviews] = useState([]);
  useEffect(() => {
    let active = true;
    getPublicReviews()
      .then((res) => active && setReviews(Array.isArray(res.reviews) ? res.reviews : []))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!reviews.length) return null;

  return (
    <section className="max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-32">
      <Eyebrow>From learners</Eyebrow>
      <h2 className="mt-4 font-serif text-fg text-[40px] sm:text-[56px] leading-[1.02]">
        <SplitWords text="In their words." />
      </h2>
      <div className="mt-12 columns-1 md:columns-2 lg:columns-3 gap-4 [&>*]:mb-4">
        {reviews.map((r, i) => (
          <Reveal key={r._id} delay={i * 0.06} className="break-inside-avoid">
            <figure className="rounded-[24px] bg-card border border-line p-6">
              <div className="flex gap-0.5 text-ember" aria-label={`${r.rating} out of 5`}>
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star key={s} size={15} fill={s < r.rating ? "currentColor" : "none"} strokeWidth={1.6} />
                ))}
              </div>
              <blockquote className="mt-4 font-serif text-[21px] leading-snug text-fg">&ldquo;{r.comment}&rdquo;</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                {r.authorPicture ? (
                  <img src={r.authorPicture} alt="" referrerPolicy="no-referrer" className="w-9 h-9 rounded-full object-cover" />
                ) : (
                  <span className="w-9 h-9 rounded-full bg-ember text-ink grid place-items-center font-label text-[13px]">
                    {(r.authorName || "?").slice(0, 1)}
                  </span>
                )}
                <span>
                  <span className="block font-label text-[14px] text-fg">{r.authorName}</span>
                  <span className="block font-label text-[12px] text-muted">{r.roleLabel}</span>
                </span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Final CTA + footer                                                  */
/* ------------------------------------------------------------------ */

export function FinalCta({ onGetStarted, isSignedIn }) {
  return (
    <section className="max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-32">
      <div className="grain relative rounded-[36px] bg-ember text-ink overflow-hidden px-7 py-14 sm:px-14 sm:py-20 grid grid-cols-1 md:grid-cols-[1fr_auto] items-center gap-10">
        <div>
          <h2 className="font-serif text-[44px] sm:text-[72px] leading-[0.98] tracking-[-0.015em]">
            <SplitWords text="Your next interview is" />
            <br />
            <SplitWords text="two minutes away." className="italic" delay={0.2} />
          </h2>
          <Reveal delay={0.3}>
            <motion.button
              type="button"
              onClick={onGetStarted}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="group mt-10 inline-flex items-center gap-2 h-14 px-7 rounded-full bg-ink text-paper font-label text-[16px]"
            >
              {isSignedIn ? "Go to your dashboard" : "Start practicing free"}
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </motion.button>
          </Reveal>
        </div>
        <div className="justify-self-center w-[220px] h-[220px] rounded-full bg-paper grid place-items-center">
          <Mascot mood="cheer" size={150} />
        </div>
      </div>
    </section>
  );
}

export function Footer({ onOpenGuides, onOpenTerms, onGetStarted, onJump }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["40%", "0%"]);

  return (
    <footer ref={ref} className="border-t border-line overflow-hidden">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2">
          <p className="font-serif text-[28px] leading-tight text-fg max-w-[18ch]">
            Practice out loud. <em className="text-ember">Show up ready.</em>
          </p>
        </div>
        <nav aria-label="Product" className="flex flex-col gap-2 font-label text-[14px]">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-1">Product</span>
          {[
            ["#how", "How it works"],
            ["#feedback", "Feedback"],
            ["#levels", "Levels"],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              onClick={(e) => {
                e.preventDefault();
                onJump(href);
              }}
              className="text-fg hover:text-ember transition-colors w-fit"
            >
              {label}
            </a>
          ))}
        </nav>
        <nav aria-label="Company" className="flex flex-col gap-2 font-label text-[14px]">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-1">More</span>
          <a
            href="/guides"
            onClick={(e) => {
              e.preventDefault();
              onOpenGuides();
            }}
            className="text-fg hover:text-ember transition-colors w-fit"
          >
            Motivation
          </a>
          <button type="button" onClick={onOpenTerms} className="text-left text-fg hover:text-ember transition-colors w-fit">
            Terms and privacy
          </button>
          <button type="button" onClick={onGetStarted} className="text-left text-fg hover:text-ember transition-colors w-fit">
            Sign in
          </button>
        </nav>
      </div>
      <div className="max-w-6xl mx-auto px-5 sm:px-8 mt-12 flex flex-col sm:flex-row justify-between gap-2 font-label text-[12px] text-muted">
        <span>© {new Date().getFullYear()} SpeakForge · For adults 18+</span>
        <span>For students, freshers and anyone with something to say.</span>
      </div>
      <motion.div style={{ y }} className="text-fg text-[15vw] leading-none text-center mt-10 pb-[5vw] select-none" aria-hidden="true">
        <Wordmark />
      </motion.div>
    </footer>
  );
}
