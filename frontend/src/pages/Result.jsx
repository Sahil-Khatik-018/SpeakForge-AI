import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Check, CheckCircle2, Lightbulb, RotateCcw, Sparkles, Target, ThumbsDown, ThumbsUp } from "lucide-react";
import { useAuth } from "../context/useAuth";
import { ratePracticeFeedback } from "../services/practice.service";
import AppShell from "../components/AppShell.jsx";
import Mascot from "../components/brand/Mascot";
import { MASCOT_NAME } from "../components/brand/mascotName";
import { Bar, Bubble, Card, CountUp, Eyebrow, Item, ScoreRing } from "../components/app/ui";
import { btn, scoreTone } from "../components/app/styles";
import { rememberPhrases } from "../utils/userStore";

const mascotSays = (score) => {
  if (score >= 85) return "That was really good. Say it like that in the room.";
  if (score >= 70) return "Solid answer. A couple of small fixes below.";
  if (score >= 50) return "Good base. Fix one thing below and try again.";
  return "Everyone starts here. Pick one tip and go again.";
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
        className="px-1 rounded-md bg-ember-soft text-ember-deep dark:bg-ember/20 dark:text-[#f0835e] line-through decoration-1"
      >
        {part}
      </mark>
    );
  });
};


function ListCard({ title, items, icon: Icon, iconClass, delay = 0 }) {
  return (
    <Card className="h-full p-6 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className={`w-9 h-9 rounded-full grid place-items-center ${iconClass}`}>
          <Icon size={17} />
        </span>
        <h2 className="font-serif text-[24px] leading-none text-fg">{title}</h2>
      </div>
      {items.length === 0 ? (
        <p className="font-body text-[14px] text-muted">Nothing to add here.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item, idx) => (
            <motion.li
              key={idx}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: delay + idx * 0.06 }}
              className="flex gap-2.5 font-body text-[14.5px] leading-relaxed text-fg/85"
            >
              <span className="mt-[9px] w-1 h-1 rounded-full bg-muted shrink-0" />
              <span>{item}</span>
            </motion.li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default function Result({ session, onNavigate, onPracticeAgain, onBackToDashboard, onSessionUpdated }) {
  const { user, logout } = useAuth();
  const [ratingBusy, setRatingBusy] = useState(false);
  const [ratingError, setRatingError] = useState("");

  useEffect(() => {
    if (session?.evaluation) rememberPhrases(user, session);
  }, [session, user]);

  if (!session || !session.evaluation) {
    return (
      <AppShell activePage="result" onNavigate={onNavigate} user={user} onLogout={logout}>
        <Item>
          <Card className="p-10 text-center flex flex-col items-center gap-4">
            <Mascot mood="sleepy" size={96} />
            <p className="font-serif text-[28px] text-fg">No feedback here yet.</p>
            <button type="button" onClick={onBackToDashboard} className={btn.primary}>
              Back to home
            </button>
          </Card>
        </Item>
      </AppShell>
    );
  }

  const { prompt, transcript, evaluation, feedbackUseful } = session;
  const overallScore = evaluation.overallScore ?? 0;
  const tone = scoreTone(overallScore);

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
          feedbackUseful: res.feedbackUseful !== undefined ? res.feedbackUseful : useful,
        });
      }
    } catch (err) {
      setRatingError(err?.response?.data?.message || "Couldn't save your feedback.");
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
        <button type="button" onClick={onBackToDashboard} className="inline-flex items-center gap-2 normal-case tracking-normal font-label text-[14px] text-muted hover:text-fg transition-colors">
          <ArrowLeft size={16} />
          Home
        </button>
      }
      headerRight={
        <button type="button" onClick={onPracticeAgain} className={`${btn.primary} !h-10`}>
          <RotateCcw size={15} />
          Try again
        </button>
      }
    >
      {/* Score */}
      <Item>
        <Card className="p-6 sm:p-9 grid grid-cols-1 md:grid-cols-[auto_1fr] gap-8 items-center">
          <ScoreRing value={overallScore} size={184} className="mx-auto">
            <div className="text-center">
              <p className="font-serif text-[64px] leading-none text-fg tabular-nums">
                <CountUp value={overallScore} />
              </p>
              <p className="mt-1 font-mono text-[12px] text-muted">out of 100</p>
            </div>
          </ScoreRing>

          <div className="flex flex-col gap-5 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`inline-flex items-center h-8 px-3 rounded-full font-label text-[13px] font-medium ${tone.chip}`}>{tone.label}</span>
              <Eyebrow>Your feedback</Eyebrow>
            </div>
            <p className="font-serif text-[26px] sm:text-[30px] leading-[1.15] text-fg text-pretty">{evaluation.summary}</p>
            <div className="flex items-end gap-3">
              <Mascot mood={overallScore >= 70 ? "happy" : "cheer"} size={64} title={MASCOT_NAME} />
              <Bubble className="mb-6 max-w-[320px]">{mascotSays(overallScore)}</Bubble>
            </div>
          </div>
        </Card>
      </Item>

      {/* Breakdown + fillers */}
      <Item className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-7 p-6 sm:p-7 flex flex-col gap-6">
          <h2 className="font-serif text-[26px] leading-none text-fg">Breakdown</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
            {categories.map((cat, i) => (
              <div key={cat.label} className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between">
                  <span className="font-label text-[14px] text-fg">{cat.label}</span>
                  <span className="font-mono text-[13px] text-muted tabular-nums">{cat.score}</span>
                </div>
                <Bar value={cat.score} className={scoreTone(cat.score).bar} delay={0.2 + i * 0.08} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5 p-6 sm:p-7 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-4">
            <h2 className="font-serif text-[26px] leading-none text-fg">Filler words</h2>
            <span className="font-serif text-[44px] leading-none text-ember tabular-nums">
              <CountUp value={fillerWordTotal} />
            </span>
          </div>
          {fillerCounts.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {fillerCounts.map((item) => (
                <span key={item.word} className="inline-flex items-center gap-2 h-8 px-3 rounded-full bg-card-2 font-label text-[13px] text-fg">
                  <span className="line-through decoration-ember decoration-2">{item.word}</span>
                  <span className="font-mono text-[11.5px] text-muted">×{item.count}</span>
                </span>
              ))}
            </div>
          ) : (
            <p className="font-body text-[14px] text-muted">Clean answer. No filler words caught.</p>
          )}
          <p className="mt-auto font-body text-[13px] text-muted">
            Tip: when you feel an &ldquo;um&rdquo; coming, pause instead. A short silence sounds confident.
          </p>
        </Card>
      </Item>

      {/* Coaching */}
      <Item className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        <ListCard title="What worked" items={evaluation.strengths || []} icon={Check} iconClass="bg-sage-soft text-sage dark:bg-sage/20 dark:text-[#7fc4a8]" delay={0.3} />
        <ListCard title="Work on" items={evaluation.weaknesses || []} icon={Target} iconClass="bg-ember-soft text-ember-deep dark:bg-ember/15 dark:text-[#f0835e]" delay={0.4} />
        <ListCard title="Say it better" items={evaluation.suggestions || []} icon={Lightbulb} iconClass="bg-sun/30 text-[#8a5a00] dark:bg-sun/15 dark:text-sun" delay={0.5} />
      </Item>

      {/* Transcript */}
      <Item>
        <Card className="p-6 sm:p-9 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-[26px] leading-none text-fg">What you said</h2>
            <span className="font-mono text-[11.5px] text-muted">Raw audio discarded after transcription</span>
          </div>
          <div className="rounded-2xl bg-card-2/60 p-5 border-l-2 border-ember">
            <p className="font-body text-[13px] text-muted mb-2">&ldquo;{prompt}&rdquo;</p>
            <p className="font-body text-[17px] leading-[1.75] text-fg max-w-prose">
              {renderHighlightedTranscript(transcript, evaluation.fillerWords)}
            </p>
          </div>

          <div className="pt-5 border-t border-line flex flex-wrap items-center justify-between gap-4">
            <AnimatePresence mode="wait" initial={false}>
              {feedbackUseful === true || feedbackUseful === false ? (
                <motion.div key="done" role="status" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2.5 font-body text-[14px] text-muted">
                  <CheckCircle2 size={18} className="text-sage dark:text-[#7fc4a8]" />
                  {feedbackUseful ? "Thanks. Glad it helped." : "Thanks. We'll use this to coach better."}
                </motion.div>
              ) : (
                <motion.div key="ask" exit={{ opacity: 0 }} className="w-full flex flex-wrap items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 font-body text-[14px] text-muted">
                    <Sparkles size={16} className="text-ember" />
                    {ratingError || "Was this feedback useful?"}
                  </span>
                  <div className={`flex items-center gap-2 transition-opacity ${ratingBusy ? "opacity-50" : ""}`}>
                    <button type="button" disabled={ratingBusy} onClick={() => handleRate(true)} className={btn.ghost}>
                      <ThumbsUp size={15} />
                      Useful
                    </button>
                    <button type="button" disabled={ratingBusy} onClick={() => handleRate(false)} className={btn.quiet}>
                      <ThumbsDown size={15} />
                      Not really
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Card>
      </Item>

      <Item className="flex justify-center pb-6">
        <button type="button" onClick={onPracticeAgain} className={btn.ember}>
          <RotateCcw size={17} />
          Try this level again
        </button>
      </Item>
    </AppShell>
  );
}
