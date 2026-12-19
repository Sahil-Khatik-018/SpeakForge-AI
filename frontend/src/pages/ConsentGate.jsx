import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ArrowRight, Check, Cpu, Download, FileText, MicOff } from "lucide-react";
import { useAuth } from "../context/useAuth";
import { acceptConsent, getTermsAndPrivacy } from "../services/user.service";
import AuthLayout from "../components/AuthLayout";
import usePageMeta from "../utils/usePageMeta";

function Tick({ checked, onChange, children }) {
  return (
    <label className="group flex items-start gap-4 cursor-pointer select-none rounded-2xl border border-line bg-card px-4 py-4 transition-colors hover:border-fg/30 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ember">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="sr-only" />
      <span
        className={`mt-0.5 w-6 h-6 shrink-0 rounded-lg border-2 grid place-items-center transition-colors duration-200 ${
          checked ? "bg-ember border-ember" : "border-line bg-page group-hover:border-fg/40"
        }`}
        aria-hidden="true"
      >
        <AnimatePresence>
          {checked && (
            <motion.span
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 20 }}
            >
              <Check size={15} strokeWidth={3} className="text-ink" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span className="font-body text-[15px] leading-relaxed text-fg">{children}</span>
    </label>
  );
}

export default function ConsentGate() {
  usePageMeta({ title: "Before you start", noindex: true });
  const { user, updateUser, logout } = useAuth();
  const [terms, setTerms] = useState(null);
  const [isAdult, setIsAdult] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getTermsAndPrivacy()
      .then((res) => {
        if (active) setTerms(res.terms || null);
      })
      .catch(() => {
        // Fallback summary copy already matches backend terms.
      });
    return () => {
      active = false;
    };
  }, []);

  const canSubmit = isAdult && acceptTerms && !submitting;
  const ticks = Number(isAdult) + Number(acceptTerms);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setError("");
    setSubmitting(true);
    try {
      const res = await acceptConsent({
        isAdult: true,
        acceptTerms: true,
        speakingLevel: user?.speakingLevel || "beginner",
      });
      if (res.user) {
        updateUser(res.user);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "We couldn't save your consent. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const facts = [
    {
      icon: MicOff,
      title: "Audio isn't stored",
      body:
        terms?.audioPolicy ||
        "Your spoken audio is streamed in memory for transcription and immediately discarded. We never save audio files.",
    },
    {
      icon: FileText,
      title: "What we save",
      body:
        terms?.storagePolicy ||
        "Your name, email, date of birth, answers to a few welcome questions, transcripts and scores. Your date of birth and optional phone number are encrypted.",
    },
    {
      icon: Cpu,
      title: "Who processes it",
      body:
        terms?.processors ||
        "Speech-to-text is powered by Groq, and structured coaching feedback is generated via Google Gemini.",
    },
    {
      icon: Download,
      title: "Your controls",
      body:
        terms?.dataRights ||
        "Download all your saved data in JSON format or permanently delete your account anytime from your Dashboard.",
    },
  ];

  const firstName = (user?.name || "").split(" ")[0];

  return (
    <AuthLayout
      mood={submitting ? "thinking" : ticks === 2 ? "happy" : "idle"}
      panelTitle={
        ticks === 2 ? (
          <>
            All set. <em className="text-ember">Let&apos;s go.</em>
          </>
        ) : (
          <>
            One quick thing <em className="text-ember">before we start.</em>
          </>
        )
      }
      panelNote="We'd rather tell you plainly what happens to your voice than bury it in fine print."
      topLeft={
        <button type="button" onClick={logout} className="font-label text-[14px] text-muted hover:text-fg transition-colors">
          Sign out
        </button>
      }
    >
      <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-muted">Before you start</p>
      <h1 className="mt-3 font-serif text-[40px] sm:text-[52px] leading-[1] tracking-[-0.01em]">
        {firstName ? `${firstName}, here's` : "Here's"} how your <em className="text-ember">data</em> is handled.
      </h1>

      <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-px bg-line rounded-2xl overflow-hidden border border-line">
        {facts.map(({ icon: Icon, title, body }, i) => (
          <motion.li
            key={title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.07, duration: 0.5 }}
            className="bg-card p-4 flex flex-col gap-1.5"
          >
            <span className="flex items-center gap-2 font-sans font-medium text-[15px]">
              <Icon size={16} className="text-ember" strokeWidth={1.9} />
              {title}
            </span>
            <span className="font-body text-[13px] leading-relaxed text-muted">{body}</span>
          </motion.li>
        ))}
      </ul>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3">
        <Tick checked={isAdult} onChange={setIsAdult}>
          I confirm I&apos;m <strong className="font-semibold">18 years or older</strong>.
        </Tick>
        <Tick checked={acceptTerms} onChange={setAcceptTerms}>
          I agree to the <strong className="font-semibold">Terms of Service and Privacy Policy</strong>, and to my audio being
          processed briefly by Groq and Gemini.
        </Tick>

        <AnimatePresence>
          {error && (
            <motion.div
              role="alert"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="flex items-start gap-3 rounded-2xl border border-error/40 bg-error/5 p-4">
                <AlertCircle size={18} className="text-error shrink-0 mt-0.5" />
                <p className="font-body text-[14px] text-fg">{error}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="submit"
          disabled={!canSubmit}
          whileTap={canSubmit ? { scale: 0.98 } : undefined}
          className={`group mt-3 h-14 rounded-full inline-flex items-center justify-center gap-2 font-label text-[16px] transition-all duration-300 ${
            canSubmit ? "bg-ember text-ink hover:-translate-y-0.5" : "bg-card-2 text-muted"
          }`}
        >
          {submitting ? "Saving…" : "Agree and continue"}
          <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
        </motion.button>
      </form>
    </AuthLayout>
  );
}
