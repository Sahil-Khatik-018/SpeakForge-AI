import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/useAuth";
import { useTheme } from "../context/useTheme";
import ThemeToggle from "../components/ThemeToggle.jsx";

export default function Login({ onBack }) {
  const { loginWithGoogle } = useAuth();
  const { resolvedTheme } = useTheme();
  const [error, setError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const handleSuccess = async (credentialResponse) => {
    setError("");
    const idToken = credentialResponse?.credential;

    if (!idToken) {
      setError("Google did not return a valid sign-in token.");
      return;
    }

    setSigningIn(true);
    try {
      await loginWithGoogle(idToken);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        "Google sign-in could not be completed. Please try again.";
      setError(message);
    } finally {
      setSigningIn(false);
    }
  };

  const handleError = () => {
    setError("Google sign-in failed or was cancelled. Please try again.");
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-gutter-md sm:p-gutter-lg bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface">
      {/* Minimal Auth Header */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface-secondary dark:text-dark-on-surface-secondary hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
        >
          <span
            className="material-symbols-outlined text-title-md"
            aria-hidden="true"
          >
            arrow_back
          </span>
          <span>Back to home</span>
        </button>

        <ThemeToggle />
      </header>

      {/* Centered Auth Card */}
      <main className="w-full max-w-md mx-auto my-auto py-gutter-xl">
        <article className="bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-xl p-gutter-xl flex flex-col gap-gutter-lg shadow-sm">
          <div className="flex flex-col items-center text-center gap-gutter-sm">
            <span className="w-12 h-12 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center mb-gutter-xs">
              <span
                className="material-symbols-outlined text-headline-md"
                aria-hidden="true"
              >
                graphic_eq
              </span>
            </span>
            <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Sign in to SpeakForge AI
            </h1>
            <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary text-pretty">
              Continue with your Google account to start daily speaking drills
              and track your interview feedback.
            </p>
          </div>

          {/* Google OAuth Button */}
          <div className="flex flex-col items-center gap-gutter-sm">
            <div className={signingIn ? "opacity-60 pointer-events-none" : ""}>
              <GoogleLogin
                onSuccess={handleSuccess}
                onError={handleError}
                theme={resolvedTheme === "dark" ? "filled_black" : "outline"}
                shape="pill"
                size="large"
                text="continue_with"
              />
            </div>
            {signingIn && (
              <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
                Signing in with Google...
              </span>
            )}
          </div>

          {/* Error Banner */}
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

          {/* 18+ & Privacy Note */}
          <div className="p-gutter-md rounded-lg bg-light-surface-secondary dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-xs">
              <span
                className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary"
                aria-hidden="true"
              >
                shield
              </span>
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                18+ &amp; Audio Privacy Promise
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
              SpeakForge AI is for users aged 18+. Your microphone recordings
              are processed in memory and never stored. Only transcripts and
              evaluation scores are saved.
            </p>
          </div>
        </article>
      </main>

      <footer className="max-w-5xl w-full mx-auto text-center">
        <p className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
          Protected by Google OAuth · Download or delete your data anytime
        </p>
      </footer>
    </div>
  );
}
