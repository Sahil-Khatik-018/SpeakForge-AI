import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Note } from "./app/ui";
import { btn } from "./app/styles";
import { EASE } from "./landing/ease";

/** One question at a time: progress bar, question, answer, Back and Continue. */
export default function QuestionFlow({
  step,
  total,
  title,
  note,
  error,
  canContinue,
  busy,
  continueLabel = "Continue",
  onBack,
  onContinue,
  onSkip,
  children,
}) {
  const submit = (e) => {
    e.preventDefault();
    if (canContinue && !busy) onContinue();
  };

  return (
    <form onSubmit={submit} noValidate>
      <div
        role="progressbar"
        aria-label="Progress"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={step + 1}
        className="h-1.5 rounded-full bg-card-2 overflow-hidden"
      >
        <motion.div
          className="h-full rounded-full bg-ember"
          initial={false}
          animate={{ width: `${((step + 1) / total) * 100}%` }}
          transition={{ duration: 0.5, ease: EASE }}
        />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 28 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -28 }}
          transition={{ duration: 0.28, ease: EASE }}
          className="mt-8 min-h-[280px]"
        >
          <h1 className="font-serif text-[38px] sm:text-[46px] leading-[1.05] tracking-[-0.01em] text-balance">{title}</h1>
          {note && <p className="mt-3 font-body text-[15px] text-muted leading-relaxed">{note}</p>}
          <div className="mt-7 flex flex-col gap-4">
            {children}
            {error && <Note>{error}</Note>}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="mt-8 flex items-center gap-2">
        {onBack && (
          <button type="button" onClick={onBack} disabled={busy} className={btn.quiet}>
            <ArrowLeft size={16} /> Back
          </button>
        )}
        <div className="ml-auto flex items-center gap-2">
          {onSkip && (
            <button type="button" onClick={onSkip} disabled={busy} className={btn.quiet}>
              Skip
            </button>
          )}
          <button type="submit" disabled={!canContinue || busy} className={btn.ember}>
            {busy ? "One moment…" : continueLabel} <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </form>
  );
}
