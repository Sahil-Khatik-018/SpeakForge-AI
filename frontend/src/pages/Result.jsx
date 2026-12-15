import { useState } from "react";
import { useAuth } from "../context/useAuth";
import { ratePracticeFeedback } from "../services/practice.service";
import AppShell from "../components/AppShell.jsx";

const getScoreStatus = (score) => {
  if (score >= 75) {
    return {
      label: "Strong Answer",
      badgeClass: "bg-success text-on-success",
      barClass: "bg-success",
    };
  }
  if (score >= 50) {
    return {
      label: "Good Progress",
      badgeClass: "bg-info text-on-info",
      barClass: "bg-info",
    };
  }
  return {
    label: "Keep Practicing",
    badgeClass: "bg-warning text-on-warning",
    barClass: "bg-warning",
  };
};

const getBarColorClass = (score) => {
  if (score >= 75) return "bg-success";
  if (score >= 50) return "bg-info";
  return "bg-warning";
};

const countFillerWords = (transcript, fillerWords) => {
  if (!Array.isArray(fillerWords) || fillerWords.length === 0) return [];
  const lower = (transcript || "").toLowerCase();
  const seen = new Set();
  const counts = [];

  for (const raw of fillerWords) {
    const word = String(raw || "").trim();
    const key = word.toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);

    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matches = lower.match(new RegExp(`\\b${escaped}\\b`, "g"));
    counts.push({
      word,
      count: matches ? matches.length : 1,
    });
  }
  return counts;
};

const renderHighlightedTranscript = (transcript, fillerWords) => {
  const text = transcript || "";
  if (!Array.isArray(fillerWords) || fillerWords.length === 0 || !text) {
    return text;
  }

  const uniqueTerms = [
    ...new Set(
      fillerWords
        .map((w) => String(w || "").trim())
        .filter(Boolean)
        .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    ),
  ];

  if (uniqueTerms.length === 0) return text;

  const regex = new RegExp(`(\\b(?:${uniqueTerms.join("|")})\\b)`, "gi");
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const isFiller = idx % 2 === 1;
    if (!isFiller) return part;
    return (
      <mark
        key={idx}
        className="px-1 rounded bg-light-surface-secondary dark:bg-dark-surface-secondary text-light-on-surface dark:text-dark-on-surface"
      >
        {part}
      </mark>
    );
  });
};

export default function Result({
  session,
  onNavigate,
  onPracticeAgain,
  onBackToDashboard,
  onSessionUpdated,
}) {
  const { user, logout } = useAuth();
  const [ratingBusy, setRatingBusy] = useState(false);
  const [ratingError, setRatingError] = useState("");

  if (!session || !session.evaluation) {
    return (
      <AppShell
        activePage="result"
        onNavigate={onNavigate}
        user={user}
        onLogout={logout}
      >
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            No session evaluation found.
          </p>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="px-gutter-xl py-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
          >
            Back to Dashboard
          </button>
        </div>
      </AppShell>
    );
  }

  const { prompt, transcript, evaluation, feedbackUseful } = session;
  const overallScore = evaluation.overallScore ?? 0;
  const status = getScoreStatus(overallScore);

  const categories = [
    { label: "Clarity", score: evaluation.clarity ?? 0 },
    { label: "Grammar", score: evaluation.grammar ?? 0 },
    { label: "Vocabulary", score: evaluation.vocabulary ?? 0 },
    { label: "Fluency", score: evaluation.fluency ?? 0 },
  ];

  const fillerCounts = countFillerWords(transcript, evaluation.fillerWords);
  const fillerWordTotal = evaluation.fillerWordCount ?? fillerCounts.length;

  const handleRate = async (useful) => {
    if (ratingBusy || !session._id) return;
    setRatingError("");
    setRatingBusy(true);
    try {
      const res = await ratePracticeFeedback(session._id, useful);
      if (onSessionUpdated) {
        onSessionUpdated({
          ...session,
          feedbackUseful:
            res.feedbackUseful !== undefined ? res.feedbackUseful : useful,
        });
      }
    } catch (err) {
      setRatingError(
        err?.response?.data?.message || "Couldn't save your feedback."
      );
    } finally {
      setRatingBusy(false);
    }
  };

  return (
    <AppShell
      activePage="result"
      onNavigate={onNavigate}
      user={user}
      onLogout={logout}
      headerLeft={
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface-secondary dark:text-dark-on-surface-secondary hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
        >
          <span
            className="material-symbols-outlined text-title-md"
            aria-hidden="true"
          >
            arrow_back
          </span>
          <span>Back to Dashboard</span>
        </button>
      }
      headerRight={
        <button
          type="button"
          onClick={onPracticeAgain}
          className="inline-flex items-center gap-gutter-xs px-gutter-md sm:px-gutter-lg py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md whitespace-nowrap hover:opacity-90 transition-opacity duration-state-change"
        >
          <span
            className="material-symbols-outlined text-body-lg"
            aria-hidden="true"
          >
            replay
          </span>
          <span>Try Again</span>
        </button>
      }
    >
      {/* Overall Score + 4 Category Bars */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <article className="lg:col-span-5 bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md shadow-sm">
          <div className="flex items-start justify-between gap-gutter-md">
            <div>
              <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary block mb-gutter-xs">
                Overall Score
              </span>
              <div className="flex items-center gap-gutter-xs">
                <span className="font-mono text-display-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {overallScore}
                </span>
                <span className="font-mono text-title-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                  / 100
                </span>
              </div>
            </div>
            <span
              className={`inline-flex items-center px-gutter-md py-gutter-xs rounded-full font-label text-label-md ${status.badgeClass}`}
            >
              {status.label}
            </span>
          </div>

          <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary text-pretty">
            {evaluation.summary}
          </p>

          <div className="p-gutter-md rounded-lg bg-light-surface-secondary dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline">
            <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary block mb-gutter-xs">
              Original Prompt
            </span>
            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              “{prompt}”
            </p>
          </div>
        </article>

        <article className="lg:col-span-7 bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md shadow-sm">
          <h1 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Category Breakdown
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
            {categories.map((cat) => (
              <div key={cat.label} className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                    {cat.label}
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {cat.score} / 100
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-light-surface-secondary dark:bg-dark-surface-secondary overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-surface-enter ${getBarColorClass(
                      cat.score
                    )}`}
                    style={{ width: `${Math.min(100, Math.max(0, cat.score))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-gutter-md border-t border-light-outline dark:border-dark-outline flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Filler Words Detected:
              </span>
              <span className="font-mono text-mono-md px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-secondary dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline tabular-nums">
                {fillerWordTotal}
              </span>
            </div>
            {fillerCounts.length > 0 && (
              <div className="flex flex-wrap items-center gap-gutter-xs">
                {fillerCounts.map((item) => (
                  <span
                    key={item.word}
                    className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-secondary dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                  >
                    “{item.word}” × {item.count}
                  </span>
                ))}
              </div>
            )}
          </div>
        </article>
      </section>

      {/* Strengths, Weaknesses, Suggestions */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Strengths
          </h2>
          <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            {(evaluation.strengths || []).map((item, idx) => (
              <li key={idx}>• {item}</li>
            ))}
          </ul>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Areas to Improve
          </h2>
          <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            {(evaluation.weaknesses || []).map((item, idx) => (
              <li key={idx}>• {item}</li>
            ))}
          </ul>
        </article>

        <article className="h-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Better Phrase Suggestions
          </h2>
          <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            {(evaluation.suggestions || []).map((item, idx) => (
              <li key={idx}>• {item}</li>
            ))}
          </ul>
        </article>
      </section>

      {/* Transcript + One-Tap Rating */}
      <section className="bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-md">
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Full Transcript
          </h2>
          <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
            Transcribed via Groq · Raw audio discarded
          </span>
        </header>

        <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface leading-relaxed max-w-prose">
          “{renderHighlightedTranscript(transcript, evaluation.fillerWords)}”
        </p>

        <footer className="pt-gutter-md border-t border-light-outline dark:border-dark-outline flex flex-wrap items-center justify-between gap-gutter-md">
          {feedbackUseful === true || feedbackUseful === false ? (
            <div
              role="status"
              className="animate-surface-enter flex items-center gap-gutter-sm text-light-on-surface dark:text-dark-on-surface"
            >
              <span
                className="material-symbols-outlined text-title-md text-success dark:text-accent shrink-0"
                aria-hidden="true"
              >
                check_circle
              </span>
              <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                {feedbackUseful
                  ? "Thanks for your feedback — glad this coaching helped."
                  : "Thanks for the feedback — we’ll use it to improve our coaching."}
              </span>
            </div>
          ) : (
            <>
              <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                {ratingError || "Was this AI feedback helpful?"}
              </span>
              <div
                className={`flex items-center gap-gutter-sm transition-opacity duration-surface-enter ${
                  ratingBusy ? "opacity-50" : "opacity-100"
                }`}
              >
                <button
                  type="button"
                  disabled={ratingBusy}
                  onClick={() => handleRate(true)}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border font-label text-label-md transition-colors duration-state-change bg-light-surface-secondary dark:bg-dark-surface-secondary border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface hover:opacity-80"
                >
                  <span
                    className="material-symbols-outlined text-body-lg"
                    aria-hidden="true"
                  >
                    thumb_up
                  </span>
                  <span>Helpful</span>
                </button>
                <button
                  type="button"
                  disabled={ratingBusy}
                  onClick={() => handleRate(false)}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border font-label text-label-md transition-colors duration-state-change bg-light-surface dark:bg-dark-surface border-light-outline dark:border-dark-outline text-light-on-surface-secondary dark:text-dark-on-surface-secondary hover:text-light-on-surface dark:hover:text-dark-on-surface"
                >
                  <span
                    className="material-symbols-outlined text-body-lg"
                    aria-hidden="true"
                  >
                    thumb_down
                  </span>
                  <span>Not helpful</span>
                </button>
              </div>
            </>
          )}
        </footer>
      </section>
    </AppShell>
  );
}
