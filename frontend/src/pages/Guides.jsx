import { useEffect } from "react";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, AudioLines, Brain, Mic, TrendingUp } from "lucide-react";
import Wordmark from "../components/brand/Wordmark";
import Mascot from "../components/brand/Mascot";
import { MASCOT_NAME } from "../components/brand/mascotName";
import { ThemeButton } from "../components/landing/Nav";
import { Eyebrow, Reveal, SplitWords } from "../components/landing/Reveal";
import { EASE } from "../components/landing/ease";
import { GUIDE_READ_KEY } from "../utils/userStore";
import usePageMeta from "../utils/usePageMeta";

const GUIDE_CARDS = [
  {
    icon: Mic,
    tag: "Mindset",
    title: "Fluency comes from speaking, not just reading",
    body: "Videos and grammar rules build passive understanding. Speaking out loud for 90 to 120 seconds a day trains your brain to find words calmly when the pressure is real.",
  },
  {
    icon: AudioLines,
    tag: "Delivery",
    title: "Swap filler words for a calm pause",
    body: "“Umm”, “actually” and “basically” make you sound rushed. A one-second silence sounds deliberate and confident, and it lifts your clarity score straight away.",
  },
  {
    icon: Brain,
    tag: "Structure",
    title: "Use STAR for crisp interview answers",
    body: "Give the Situation and Task in two sentences, spend most of your time on the Action you took, and finish with a Result you can measure.",
  },
  {
    icon: TrendingUp,
    tag: "Consistency",
    title: "Aim for clear, not perfect",
    body: "Interviewers hire people who explain things plainly. Read your transcript after each session, use one better phrase next time, and keep showing up.",
  },
];

const QUICK_HABITS = [
  { step: "01", title: "Speak for at least 60–90 seconds", detail: "Give a full example, not a two-line summary." },
  { step: "02", title: "Keep a steady 120–150 wpm pace", detail: "Slowing down a little gives you time to pick stronger words." },
  { step: "03", title: "Steal one rewrite per session", detail: "Pick one “Say it better” line and use it in your next answer." },
];

export default function Guides({ onBack, onGetStarted }) {
  usePageMeta({ title: "Speaking tips for interviews", description: "Practical speaking tips: cut filler words, use STAR for interview answers, keep a steady pace, and build confidence out loud in three minutes a day." });
  useEffect(() => {
    window.scrollTo(0, 0);
    try {
      localStorage.setItem(GUIDE_READ_KEY, "1");
    } catch {
      // ignore
    }
  }, []);

  return (
    <div className="grain min-h-screen flex flex-col bg-page text-fg">
      <header className="sticky top-0 z-30 bg-page/80 backdrop-blur-xl border-b border-line/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <button type="button" onClick={onBack} className="text-[22px] text-fg" aria-label="SpeakForge home">
            <Wordmark />
          </button>
          <div className="flex items-center gap-1.5">
            <ThemeButton />
            <button type="button" onClick={onBack} className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full font-label text-[14px] text-muted hover:text-fg hover:bg-card-2 transition-colors">
              <ArrowLeft size={15} />
              Home
            </button>
            <button type="button" onClick={onGetStarted} className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-invert text-on-invert font-label text-[14px] font-medium hover:opacity-90 transition-opacity">
              Start free
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-14 sm:py-20 flex flex-col gap-20 sm:gap-28">
        {/* Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-10 items-end">
          <div className="flex flex-col gap-6 max-w-3xl">
            <Eyebrow>Motivation &amp; speaking guides</Eyebrow>
            <h1 className="font-serif text-[48px] sm:text-[76px] leading-[0.98] tracking-[-0.02em]">
              <SplitWords text="Confidence is built" />{" "}
              <em className="text-ember">
                <SplitWords text="out loud." delay={0.25} />
              </em>
            </h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
              className="font-body text-[17px] leading-relaxed text-muted max-w-[56ch]"
            >
              Most people already know what they want to say. They just rarely hear themselves say it before interview day. Read
              these before your daily drill.
            </motion.p>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.3, ease: EASE }}>
            <Mascot mood="wave" size={150} followCursor title={MASCOT_NAME} />
          </motion.div>
        </section>

        {/* Principles */}
        <section aria-label="Speaking principles" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {GUIDE_CARDS.map((card, i) => {
            const Icon = card.icon;
            return (
              <Reveal key={card.title} delay={(i % 2) * 0.08}>
                <motion.article
                  whileHover={{ y: -4 }}
                  transition={{ type: "spring", stiffness: 400, damping: 28 }}
                  className="h-full rounded-[28px] bg-card border border-line p-7 sm:p-9 flex flex-col gap-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-11 h-11 rounded-full bg-ember-soft dark:bg-ember/15 text-ember-deep dark:text-[#f0835e] grid place-items-center">
                      <Icon size={20} />
                    </span>
                    <span className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-muted">{card.tag}</span>
                  </div>
                  <h2 className="font-serif text-[30px] sm:text-[34px] leading-[1.05] text-fg">{card.title}</h2>
                  <p className="font-body text-[15px] leading-relaxed text-muted">{card.body}</p>
                </motion.article>
              </Reveal>
            );
          })}
        </section>

        {/* Warm-up */}
        <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-16">
          <Reveal className="flex flex-col gap-4">
            <Eyebrow>Daily routine</Eyebrow>
            <h2 className="font-serif text-[40px] sm:text-[52px] leading-[1] tracking-[-0.01em]">
              Your three-minute <em className="text-ember">warm-up.</em>
            </h2>
            <p className="font-body text-[16px] text-muted max-w-[40ch]">Small habits every day beat long cram sessions once a month.</p>
          </Reveal>
          <ol className="flex flex-col">
            {QUICK_HABITS.map((habit, i) => (
              <Reveal key={habit.step} as="li" delay={i * 0.08} className="grid grid-cols-[56px_1fr] gap-4 py-6 border-t border-line last:border-b">
                <span className="font-mono text-[13px] text-ember pt-1.5">{habit.step}</span>
                <div>
                  <p className="font-serif text-[26px] leading-tight text-fg">{habit.title}</p>
                  <p className="mt-1.5 font-body text-[15px] text-muted">{habit.detail}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* CTA */}
        <Reveal>
          <section className="relative overflow-hidden rounded-[32px] bg-ink text-paper p-8 sm:p-14 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="flex flex-col gap-4 max-w-xl">
              <h2 className="font-serif text-[38px] sm:text-[52px] leading-[1.02]">
                Try it on a <em className="text-ember">real question.</em>
              </h2>
              <p className="font-body text-[16px] text-paper/60">
                Record a one or two minute answer and get your transcript, filler words and coaching right after.
              </p>
            </div>
            <button type="button" onClick={onGetStarted} className="self-start md:self-auto inline-flex items-center gap-2 h-13 px-7 py-4 rounded-full bg-ember text-ink font-label text-[15px] font-medium hover:bg-[#f0683a] transition-colors">
              <Mic size={18} />
              Start practicing free
            </button>
            <div className="pointer-events-none absolute -right-24 -bottom-24 w-80 h-80 rounded-full border border-paper/[0.07]" aria-hidden="true" />
          </section>
        </Reveal>
      </main>

      <footer className="border-t border-line">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-[12px] text-muted">
          <span>SpeakForge · For adults 18+ · Recordings are never saved</span>
          <button type="button" onClick={onBack} className="hover:text-fg transition-colors">
            Back to home
          </button>
        </div>
      </footer>
    </div>
  );
}
