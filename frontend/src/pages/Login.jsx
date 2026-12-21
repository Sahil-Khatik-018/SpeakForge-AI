import { useState } from "react";
import { Link } from "react-router";
import { GoogleLogin } from "@react-oauth/google";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ArrowLeft, MicOff, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/useAuth";
import { useTheme } from "../context/useTheme";
import { passwordLogin } from "../services/auth.service";
import AuthLayout from "../components/AuthLayout";
import { PasswordField, TextField } from "../components/app/form";
import { btn } from "../components/app/styles";
import { readFormError } from "../utils/formError";
import usePageMeta from "../utils/usePageMeta";

export default function Login({ onBack }) {
  usePageMeta({ title: "Sign in", noindex: true });
  const { loginWithGoogle, startSession } = useAuth();
  const { resolvedTheme } = useTheme();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [showingPassword, setShowingPassword] = useState(false);

  const handleSuccess = async (credentialResponse) => {
    setError("");
    const idToken = credentialResponse?.credential;

    if (!idToken) {
      setError("Google didn't send back a valid sign-in. Try again.");
      return;
    }

    setSigningIn(true);
    try {
      await loginWithGoogle(idToken);
    } catch (err) {
      setError(err?.response?.data?.message || "We couldn't finish signing you in. Try again.");
    } finally {
      setSigningIn(false);
    }
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSigningIn(true);
    try {
      startSession(await passwordLogin(identifier, password));
    } catch (err) {
      setError(readFormError(err).message);
    } finally {
      setSigningIn(false);
    }
  };

  const handleError = () => {
    setError("Google sign-in was cancelled or failed. Try again.");
  };

  return (
    <AuthLayout
      mood={signingIn ? "thinking" : showingPassword ? "sleepy" : error ? "cheer" : "wave"}
      panelTitle={
        <>
          Good to see you. <em className="text-ember">Ready to talk?</em>
        </>
      }
      panelNote="Sign in, answer one question, and get your first feedback in about two minutes."
      topLeft={
        <button
          type="button"
          onClick={onBack}
          className="hidden lg:inline-flex items-center gap-1.5 font-label text-[14px] text-muted hover:text-fg transition-colors"
        >
          <ArrowLeft size={16} /> Back to home
        </button>
      }
    >
      <h1 className="font-serif text-[44px] sm:text-[56px] leading-[1] tracking-[-0.01em]">
        Sign in to <em className="text-ember">practice.</em>
      </h1>
      <p className="mt-4 font-body text-[16px] text-muted leading-relaxed max-w-[42ch]">
        Use your email or username, or continue with Google.
      </p>

      <form onSubmit={handlePasswordLogin} className="mt-8 flex flex-col gap-4">
        <TextField
          label="Email or username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />
        <PasswordField
          label="Password"
          onVisibleChange={setShowingPassword}
          autoComplete="current-password"
          required
          maxLength={128}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="submit" disabled={signingIn} className={btn.ember}>
            Sign in
          </button>
          <Link to="/forgot-password" className="font-label text-[14px] text-muted hover:text-fg underline underline-offset-4">
            Forgot password?
          </Link>
        </div>
      </form>

      <div className="mt-7 flex items-center gap-4 font-body text-[13px] text-muted" aria-hidden="true">
        <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
      </div>

      <div className="mt-7 flex flex-col items-start gap-3">
        <div className={`transition-opacity ${signingIn ? "opacity-50 pointer-events-none" : ""}`}>
          <GoogleLogin
            onSuccess={handleSuccess}
            onError={handleError}
            theme={resolvedTheme === "dark" ? "filled_black" : "outline"}
            shape="pill"
            size="large"
            text="continue_with"
          />
        </div>
        <AnimatePresence>
          {signingIn && (
            <motion.span
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="font-label text-[13px] text-muted"
            >
              Signing you in…
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-error/40 bg-error/5 p-4">
              <AlertCircle size={18} className="text-error shrink-0 mt-0.5" />
              <p className="font-body text-[14px] text-fg">{error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mt-7 font-body text-[15px] text-muted">
        New here?{" "}
        <Link to="/signup" className="text-fg font-medium underline underline-offset-4">
          Create an account
        </Link>
      </p>

      <ul className="mt-8 pt-6 border-t border-line flex flex-col gap-3 font-body text-[14px] text-muted">
        <li className="flex items-start gap-3">
          <MicOff size={17} className="text-ember shrink-0 mt-0.5" strokeWidth={1.8} />
          Your recordings are never saved, only the transcript and scores.
        </li>
        <li className="flex items-start gap-3">
          <ShieldCheck size={17} className="text-ember shrink-0 mt-0.5" strokeWidth={1.8} />
          For adults 18+. Download or delete your data anytime.
        </li>
      </ul>

      <button
        type="button"
        onClick={onBack}
        className="lg:hidden mt-8 inline-flex items-center gap-1.5 font-label text-[14px] text-muted hover:text-fg"
      >
        <ArrowLeft size={16} /> Back to home
      </button>
    </AuthLayout>
  );
}
