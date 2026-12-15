import { useEffect, useState } from "react";
import { useAuth } from "../context/useAuth";
import { acceptConsent, getTermsAndPrivacy } from "../services/user.service";

export default function ConsentGate() {
  const { user, updateUser, logout } = useAuth();
  const [terms, setTerms] = useState(null);
  const [isAdult, setIsAdult] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadTerms = async () => {
      try {
        const res = await getTermsAndPrivacy();
        if (active) setTerms(res.terms || null);
      } catch {
        // Fallback summary copy already matches backend terms.
      }
    };
    loadTerms();
    return () => {
      active = false;
    };
  }, []);

  const canSubmit = isAdult && acceptTerms && !submitting;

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
      setError(
        err?.response?.data?.message ||
          "Could not record consent. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center p-gutter-md sm:p-gutter-lg bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface">
      <main className="w-full max-w-2xl mx-auto">
        <article className="bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg shadow-sm">
          {/* Header */}
          <header className="flex items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="inline-flex items-center self-start px-gutter-md py-gutter-xs rounded-full bg-light-surface-secondary dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Required Before First Session
              </span>
              <h1 className="font-headline text-headline-lg-mobile sm:text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Age Verification &amp; Data Privacy Consent
              </h1>
              <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                Review how SpeakForge AI handles your voice, transcripts, and
                account data.
              </p>
            </div>
            <span className="w-10 h-10 rounded-full bg-light-surface-secondary dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline flex items-center justify-center shrink-0">
              <span
                className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary"
                aria-hidden="true"
              >
                verified_user
              </span>
            </span>
          </header>

          {/* Terms Summary Grid */}
          <section
            aria-label="Privacy and processor disclosures"
            className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
          >
            <div className="p-gutter-md rounded-lg bg-light-surface-secondary dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-xs">
              <div className="flex items-center gap-gutter-xs">
                <span
                  className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary"
                  aria-hidden="true"
                >
                  mic_off
                </span>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Audio Never Stored
                </h2>
              </div>
              <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                {terms?.audioPolicy ||
                  "Your spoken audio is streamed in memory for transcription and immediately discarded. We never save audio files."}
              </p>
            </div>

            <div className="p-gutter-md rounded-lg bg-light-surface-secondary dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-xs">
              <div className="flex items-center gap-gutter-xs">
                <span
                  className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary"
                  aria-hidden="true"
                >
                  description
                </span>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  What Is Saved
                </h2>
              </div>
              <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                {terms?.storagePolicy ||
                  "Your Google profile basics, practice prompts, text transcripts, and AI evaluation scores are stored for your history."}
              </p>
            </div>

            <div className="p-gutter-md rounded-lg bg-light-surface-secondary dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-xs">
              <div className="flex items-center gap-gutter-xs">
                <span
                  className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary"
                  aria-hidden="true"
                >
                  memory
                </span>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  AI Processors
                </h2>
              </div>
              <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                {terms?.processors ||
                  "Speech-to-text is powered by Groq, and structured coaching feedback is generated via Google Gemini."}
              </p>
            </div>

            <div className="p-gutter-md rounded-lg bg-light-surface-secondary dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-xs">
              <div className="flex items-center gap-gutter-xs">
                <span
                  className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary"
                  aria-hidden="true"
                >
                  manage_accounts
                </span>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Your Data Rights
                </h2>
              </div>
              <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                {terms?.dataRights ||
                  "Download all your saved data in JSON format or permanently delete your account anytime from your Dashboard."}
              </p>
            </div>
          </section>

          {error && (
            <div
              role="alert"
              className="p-gutter-md rounded-md bg-light-surface-secondary dark:bg-dark-surface-secondary border border-error flex items-start gap-gutter-sm"
            >
              <span
                className="material-symbols-outlined text-title-md text-error shrink-0"
                aria-hidden="true"
              >
                error
              </span>
              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                {error}
              </p>
            </div>
          )}

          {/* 2 Required Checkboxes */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-gutter-md pt-gutter-sm border-t border-light-outline dark:border-dark-outline"
          >
            <label className="flex items-start gap-gutter-md cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isAdult}
                onChange={(e) => setIsAdult(e.target.checked)}
                className="mt-1 w-4 h-4 rounded-sm border-light-outline dark:border-dark-outline accent-light-primary dark:accent-accent focus:ring-accent"
              />
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                I confirm that I am <strong>18 years of age or older</strong>.
              </span>
            </label>

            <label className="flex items-start gap-gutter-md cursor-pointer select-none">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-1 w-4 h-4 rounded-sm border-light-outline dark:border-dark-outline accent-light-primary dark:accent-accent focus:ring-accent"
              />
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                I agree to the{" "}
                <strong>Terms of Service &amp; Privacy Policy</strong> and
                consent to transient audio processing via Groq and Gemini.
              </span>
            </label>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-gutter-md pt-gutter-sm">
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded-[10px] bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-light-on-surface-secondary dark:text-dark-on-surface-secondary font-label text-label-lg hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
              >
                Sign Out
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className={`inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-opacity duration-state-change ${
                  canSubmit ? "hover:opacity-90" : "opacity-50"
                }`}
              >
                <span>
                  {submitting
                    ? "Saving Consent..."
                    : "Accept & Continue to Dashboard"}
                </span>
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </button>
            </div>
          </form>
        </article>
      </main>
    </div>
  );
}
