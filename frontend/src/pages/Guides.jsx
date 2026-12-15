import ThemeToggle from "../components/ThemeToggle.jsx";
import { useTheme } from "../context/useTheme.js";

const GUIDE_CARDS = [
  {
    icon: "record_voice_over",
    tag: "Mindset",
    title: "Fluency comes from speaking, not just reading",
    body: "Watching videos and reading grammar rules builds passive understanding. Speaking out loud for just 90 to 120 seconds a day trains your brain to retrieve words calmly under real interview pressure.",
  },
  {
    icon: "graphic_eq",
    tag: "Delivery",
    title: "Replace filler words with a calm pause",
    body: "Saying “umm”, “actually”, or “basically” rushes your thoughts. Pausing silently for one second sounds deliberate and confident—and immediately improves your Clarity score.",
  },
  {
    icon: "psychology",
    tag: "Structure",
    title: "Use STAR for crisp interview answers",
    body: "Open with the Situation and Task in two sentences, spend most of your time on the Action you personally took, and finish with a measurable Result.",
  },
  {
    icon: "trending_up",
    tag: "Consistency",
    title: "Aim for clear ideas, not textbook perfection",
    body: "Interviewers hire people who explain trade-offs clearly in plain English. Review your transcript after every session, apply one better phrase, and stay consistent.",
  },
];

const QUICK_HABITS = [
  {
    step: "01",
    title: "Speak for at least 60–90 seconds",
    detail: "Give complete examples instead of two-sentence summaries.",
  },
  {
    step: "02",
    title: "Keep a steady 120–150 WPM pace",
    detail: "Slowing down slightly gives you time to choose stronger verbs.",
  },
  {
    step: "03",
    title: "Review one rewrite per session",
    detail: "Pick a single Better Phrase Suggestion and use it next time.",
  },
];

export default function Guides({ onBack, onGetStarted }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface">
      {/* Sticky Glassy Header */}
      <header className="sticky top-0 z-30 bg-light-background/80 dark:bg-dark-background/80 backdrop-blur-md border-b border-light-outline dark:border-dark-outline">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-gutter-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
          >
            <span className="w-8 h-8 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                graphic_eq
              </span>
            </span>
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              SpeakForge AI
            </span>
          </button>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <ThemeToggle displayClass="hidden sm:inline-flex" />
            <button
              type="button"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
              aria-label="Toggle theme"
              className="sm:hidden w-9 h-9 rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex items-center justify-center text-light-on-surface dark:text-dark-on-surface"
            >
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                {resolvedTheme === "dark" ? "light_mode" : "dark_mode"}
              </span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="hidden sm:inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-secondary dark:hover:bg-dark-surface-secondary transition-colors duration-state-change"
            >
              <span
                className="material-symbols-outlined text-body-lg"
                aria-hidden="true"
              >
                arrow_back
              </span>
              <span>Home</span>
            </button>
            <button
              type="button"
              onClick={onGetStarted}
              className="inline-flex items-center justify-center px-gutter-md sm:px-gutter-lg py-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md sm:text-label-lg whitespace-nowrap hover:opacity-90 transition-opacity duration-state-change"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-section flex flex-col gap-section">
        {/* Hero */}
        <section className="max-w-3xl flex flex-col gap-gutter-md">
          <div className="inline-flex items-center gap-gutter-sm self-start px-gutter-md py-gutter-xs rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline">
            <span className="w-2 h-2 rounded-full bg-accent" />
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Motivation &amp; Speaking Guides
            </span>
          </div>

          <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
            Confidence is built out loud, one answer at a time.
          </h1>

          <p className="font-body text-body-lg text-light-on-surface-secondary dark:text-dark-on-surface-secondary text-pretty">
            Most candidates already know what they want to say—they just rarely
            hear themselves say it out loud before interview day. Use these
            practical principles before every daily drill.
          </p>
        </section>

        {/* 4 Core Motivation & Technique Cards */}
        <section
          aria-label="Speaking principles"
          className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg"
        >
          {GUIDE_CARDS.map((card) => (
            <article
              key={card.title}
              className="bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-sm"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="w-10 h-10 rounded-lg bg-light-surface-secondary dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline flex items-center justify-center text-light-primary dark:text-dark-primary">
                  <span
                    className="material-symbols-outlined text-title-lg"
                    aria-hidden="true"
                  >
                    {card.icon}
                  </span>
                </span>
                <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-secondary dark:bg-dark-surface-secondary font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                  {card.tag}
                </span>
              </div>
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface pt-gutter-xs">
                {card.title}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary text-pretty">
                {card.body}
              </p>
            </article>
          ))}
        </section>

        {/* Daily Routine Checklist */}
        <section className="bg-light-surface-secondary dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Your 3-minute daily warm-up
            </h2>
            <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
              Small, consistent habits matter more than long, occasional cram
              sessions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {QUICK_HABITS.map((habit) => (
              <div
                key={habit.step}
                className="bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-lg p-gutter-md flex flex-col gap-gutter-xs"
              >
                <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary">
                  {habit.step}
                </span>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {habit.title}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                  {habit.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="bg-light-primary dark:bg-dark-surface border border-light-primary dark:border-dark-outline rounded-xl p-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs max-w-xl">
            <h2 className="font-headline text-headline-md text-light-on-primary dark:text-dark-on-surface">
              Ready to test your clarity on a real prompt?
            </h2>
            <p className="font-body text-body-md text-light-on-primary/80 dark:text-dark-on-surface-secondary">
              Record a 1–2 minute answer and get immediate transcript, filler
              word, and coaching feedback.
            </p>
          </div>
          <button
            type="button"
            onClick={onGetStarted}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-accent text-on-accent font-label text-label-lg shrink-0 hover:opacity-90 transition-opacity duration-state-change"
          >
            <span>Start Practicing Free</span>
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </button>
        </section>
      </main>

      <footer className="border-t border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <span className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            SpeakForge AI · 18+ Only · Audio is never stored
          </span>
          <button
            type="button"
            onClick={onBack}
            className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
          >
            Back to Home
          </button>
        </div>
      </footer>
    </div>
  );
}
