import { useState } from "react";
import ThemeToggle from "../components/ThemeToggle.jsx";
import { useTheme } from "../context/useTheme.js";
import { getTermsAndPrivacy } from "../services/user.service.js";

const PREVIEW_BARS = [
  "h-4 bg-dark-outline",
  "h-8 bg-accent",
  "h-12 bg-accent",
  "h-6 bg-dark-surface-secondary",
  "h-14 bg-accent",
  "h-9 bg-accent",
  "h-5 bg-dark-outline",
  "h-12 bg-accent",
  "h-16 bg-accent",
  "h-8 bg-dark-surface-secondary",
  "h-11 bg-accent",
  "h-7 bg-accent",
  "h-4 bg-dark-outline",
];

export default function Landing({ onGetStarted, onOpenGuides }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [termsInfo, setTermsInfo] = useState(null);

  const openTermsModal = async () => {
    setShowTermsModal(true);
    if (!termsInfo) {
      try {
        const res = await getTermsAndPrivacy();
        setTermsInfo(res.terms || null);
      } catch {
        setTermsInfo(null);
      }
    }
  };

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface"
    >
      {/* Glassy Sticky Header */}
      <header className="sticky top-0 z-30 bg-light-background/80 dark:bg-dark-background/80 backdrop-blur-md border-b border-light-outline dark:border-dark-outline">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <a
            href="#top"
            className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
          >
            <span className="w-8 h-8 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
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
          </a>

          <nav
            aria-label="Landing navigation"
            className="hidden md:flex items-center gap-gutter-lg"
          >
            <a
              href="#why"
              className="font-label text-label-lg text-light-on-surface-secondary dark:text-dark-on-surface-secondary hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
            >
              Why it matters
            </a>
            <a
              href="#how-it-works"
              className="font-label text-label-lg text-light-on-surface-secondary dark:text-dark-on-surface-secondary hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
            >
              How it works
            </a>
            <a
              href="#who"
              className="font-label text-label-lg text-light-on-surface-secondary dark:text-dark-on-surface-secondary hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
            >
              Who it&apos;s for
            </a>
            <button
              type="button"
              onClick={onOpenGuides}
              className="font-label text-label-lg text-light-on-surface-secondary dark:text-dark-on-surface-secondary hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
            >
              Motivation
            </button>
          </nav>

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
              onClick={onGetStarted}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md sm:px-gutter-lg py-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md sm:text-label-lg whitespace-nowrap transition-opacity duration-state-change hover:opacity-90"
            >
              <span>Get Started</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg pt-section pb-section">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
              <div className="inline-flex items-center gap-gutter-sm self-start px-gutter-md py-gutter-xs rounded-full bg-light-surface/80 dark:bg-dark-surface/80 backdrop-blur-md border border-light-outline dark:border-dark-outline">
                <span className="w-2 h-2 rounded-full bg-accent" />
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Personal AI Speaking Coach · 18+
                </span>
              </div>

              <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                Think clearly. Speak confidently when it counts.
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-secondary dark:text-dark-on-surface-secondary max-w-prose text-pretty">
                Practice real interview and placement questions with your
                microphone. Get instant, structured feedback on clarity, grammar,
                vocabulary, fluency, and filler words—without ever storing your
                raw audio.
              </p>

              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-opacity duration-state-change hover:opacity-90"
                >
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    mic
                  </span>
                  <span>Get Started Free</span>
                </button>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-[10px] bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-label text-label-lg transition-colors duration-state-change hover:bg-light-surface-secondary dark:hover:bg-dark-surface-secondary"
                >
                  <span>See How It Works</span>
                </a>
              </div>
            </div>

            {/* Glassy Dark Audio Studio Bento Preview */}
            <div className="lg:col-span-6">
              <div className="bg-dark-background border border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md shadow-lg">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="w-2.5 h-2.5 rounded-full bg-accent" />
                    <span className="font-title text-title-md text-dark-on-surface">
                      AI Voice Studio
                    </span>
                  </div>
                  <span className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-dark-surface-secondary border border-dark-outline font-mono text-mono-md text-accent tabular-nums">
                    82 / 100
                  </span>
                </div>

                {/* Glassy Waveform Card */}
                <div className="bg-dark-surface/90 backdrop-blur-md border border-dark-outline rounded-lg p-gutter-lg flex flex-col items-center gap-gutter-md">
                  <span className="font-label text-label-md text-dark-on-surface-secondary">
                    Go ahead, I&apos;m listening...
                  </span>
                  <div
                    className="w-full h-16 flex items-center justify-center gap-1.5"
                    aria-hidden="true"
                  >
                    {PREVIEW_BARS.map((barClass, index) => (
                      <span
                        key={index}
                        className={`w-1.5 rounded-full ${barClass}`}
                      />
                    ))}
                  </div>
                  <div className="w-full flex items-center justify-between">
                    <span className="font-mono text-mono-md text-dark-on-surface-secondary tabular-nums">
                      01:14
                    </span>
                    <span className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
                      <span className="w-9 h-9 rounded-full bg-accent text-on-accent flex items-center justify-center">
                        <span
                          className="material-symbols-outlined text-title-md"
                          aria-hidden="true"
                        >
                          mic
                        </span>
                      </span>
                    </span>
                    <span className="font-mono text-mono-md text-dark-on-surface-secondary tabular-nums">
                      03:00
                    </span>
                  </div>
                </div>

                {/* Mini Transcript & Metric Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <div className="bg-dark-surface border border-dark-outline rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-dark-on-surface-secondary">
                      Transcript
                    </span>
                    <p className="font-body text-body-md text-dark-on-surface">
                      “We benchmarked both APIs and shipped on schedule...”
                    </p>
                  </div>
                  <div className="bg-dark-surface border border-dark-outline rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-xs">
                    <span className="font-label text-label-md text-dark-on-surface-secondary">
                      Clarity &amp; Fillers
                    </span>
                    <div className="flex items-baseline justify-between">
                      <span className="font-mono text-title-lg text-accent tabular-nums">
                        86%
                      </span>
                      <span className="font-label text-label-md text-dark-on-surface-secondary tabular-nums">
                        2 fillers
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Privacy & Trust Strip */}
        <section className="border-y border-light-outline dark:border-dark-outline bg-light-surface/70 dark:bg-dark-surface/70 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg">
            <div className="flex items-start gap-gutter-md">
              <span
                className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary shrink-0"
                aria-hidden="true"
              >
                mic_off
              </span>
              <div>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Zero audio storage
                </h2>
                <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                  Raw audio is processed in memory and immediately discarded.
                  Only transcripts and scores are saved.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-gutter-md">
              <span
                className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary shrink-0"
                aria-hidden="true"
              >
                verified_user
              </span>
              <div>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  18+ verified access
                </h2>
                <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                  Built for college students, graduates, and adult job seekers
                  with transparent AI consent.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-gutter-md">
              <span
                className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary shrink-0"
                aria-hidden="true"
              >
                download
              </span>
              <div>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Full data control
                </h2>
                <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                  Export your entire history as JSON or permanently delete your
                  account anytime.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Why Speaking Practice Matters */}
        <section
          id="why"
          className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-section"
        >
          <div className="max-w-2xl mb-gutter-xl">
            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface dark:text-dark-on-surface mb-gutter-sm">
              Why speaking practice matters
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
              Reading and watching videos improves passive English. Only
              speaking out loud—and reviewing your actual words—builds interview
              composure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
              <span
                className="material-symbols-outlined text-headline-md text-light-primary dark:text-dark-primary"
                aria-hidden="true"
              >
                psychology
              </span>
              <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Bridge thoughts to speech
              </h3>
              <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary text-pretty">
                Stop freezing mid-sentence when you already know the technical
                answer in your head.
              </p>
            </article>
            <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
              <span
                className="material-symbols-outlined text-headline-md text-light-primary dark:text-dark-primary"
                aria-hidden="true"
              >
                record_voice_over
              </span>
              <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Catch hidden filler habits
              </h3>
              <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary text-pretty">
                Spot repeated “actually”, “basically”, and “you know” crutches
                before a recruiter hears them.
              </p>
            </article>
            <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
              <span
                className="material-symbols-outlined text-headline-md text-light-primary dark:text-dark-primary"
                aria-hidden="true"
              >
                trending_up
              </span>
              <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Build daily interview stamina
              </h3>
              <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary text-pretty">
                Short 1–2 minute daily drills build structured, concise answers
                without burnout.
              </p>
            </article>
          </div>
        </section>

        {/* 4-Step How It Works */}
        <section
          id="how-it-works"
          className="bg-light-surface-secondary dark:bg-dark-surface-secondary border-y border-light-outline dark:border-dark-outline"
        >
          <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-section">
            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface dark:text-dark-on-surface mb-gutter-xl">
              How it works
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
              <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
                <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary">
                  Step 1
                </span>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Get a Prompt
                </h3>
                <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                  Receive a curated interview or communication prompt, or switch
                  to another anytime.
                </p>
              </article>
              <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
                <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary">
                  Step 2
                </span>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Record Answer
                </h3>
                <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                  Speak for 1–2 minutes using your browser mic with live timer
                  and waveform feedback.
                </p>
              </article>
              <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
                <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary">
                  Step 3
                </span>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  AI Evaluation
                </h3>
                <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                  Groq transcribes your speech and Gemini scores clarity,
                  grammar, vocabulary, and fluency.
                </p>
              </article>
              <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
                <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary">
                  Step 4
                </span>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Review &amp; Retry
                </h3>
                <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                  Read your transcript, apply better phrase suggestions, and
                  track progress over time.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* What You Get + Who It's For */}
        <section
          id="who"
          className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-section flex flex-col gap-section"
        >
          <div>
            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface dark:text-dark-on-surface mb-gutter-xl">
              What you get
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  4-Pillar Score Breakdown
                </h3>
                <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                  Clear 0–100 scores across Clarity, Grammar, Vocabulary, and
                  Fluency alongside your overall score.
                </p>
              </article>
              <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Filler Word &amp; Transcript Audit
                </h3>
                <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                  Exact count and chips of filler words detected in your full
                  spoken transcript.
                </p>
              </article>
              <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Actionable Coaching Tips
                </h3>
                <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                  Specific strengths, weaknesses, and concrete rewrites you can
                  use in your next attempt.
                </p>
              </article>
            </div>
          </div>

          <div className="bg-light-primary dark:bg-dark-surface border border-light-primary dark:border-dark-outline rounded-xl p-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs max-w-xl">
              <h2 className="font-headline text-headline-md text-light-on-primary dark:text-dark-on-surface">
                Built for placements, interviews, and fluent careers
              </h2>
              <p className="font-body text-body-md text-light-on-primary/80 dark:text-dark-on-surface-secondary">
                Designed for Indian college students, fresh graduates, IELTS
                candidates, and professionals (18+) who understand English well
                and want to speak it effortlessly.
              </p>
            </div>
            <button
              type="button"
              onClick={onGetStarted}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-accent text-on-accent font-label text-label-lg shrink-0 transition-opacity duration-state-change hover:opacity-90"
            >
              <span>Start Practicing Now</span>
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <span className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            SpeakForge AI · 18+ Only · Audio is never stored
          </span>
          <div className="flex items-center gap-gutter-lg font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            <button
              type="button"
              onClick={onOpenGuides}
              className="hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
            >
              Motivation
            </button>
            <button
              type="button"
              onClick={openTermsModal}
              className="hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
            >
              Terms &amp; Privacy
            </button>
            <button
              type="button"
              onClick={onGetStarted}
              className="hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
            >
              Sign in
            </button>
          </div>
        </div>
      </footer>

      {showTermsModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="terms-modal-title"
          className="fixed inset-0 z-50 bg-dark-background/70 backdrop-blur-sm flex items-center justify-center p-gutter-md"
        >
          <div className="w-full max-w-lg bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md shadow-xl">
            <div className="flex items-center justify-between gap-gutter-md">
              <h2
                id="terms-modal-title"
                className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Terms &amp; Privacy Summary
              </h2>
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-light-surface-secondary dark:bg-dark-surface-secondary flex items-center justify-center text-light-on-surface dark:text-dark-on-surface"
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </div>
            <div className="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
              <p>
                {termsInfo?.audioPolicy ||
                  "Raw microphone audio is processed in memory for transcription and immediately discarded."}
              </p>
              <p>
                {termsInfo?.storagePolicy ||
                  "Only your Google account basics, speaking prompts, transcripts, and evaluation scores are stored."}
              </p>
              <p>
                {termsInfo?.agePolicy ||
                  "SpeakForge AI is intended strictly for adult users aged 18 and older."}
              </p>
            </div>
            <div className="flex justify-end pt-gutter-xs">
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
