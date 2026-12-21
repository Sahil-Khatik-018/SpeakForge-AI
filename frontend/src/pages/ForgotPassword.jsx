import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../context/useAuth";
import { requestPasswordReset, resetPassword } from "../services/auth.service";
import AuthLayout from "../components/AuthLayout";
import QuestionFlow from "../components/QuestionFlow";
import { PasswordField, TextField } from "../components/app/form";
import { readFormError } from "../utils/formError";
import usePageMeta from "../utils/usePageMeta";

export default function ForgotPassword() {
  usePageMeta({ title: "Reset password", noindex: true });
  const { startSession } = useAuth();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [requestId, setRequestId] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [showingPassword, setShowingPassword] = useState(false);
  const errorFor = (field) => (error?.field === field ? error.message : "");

  const handleContinue = async () => {
    setBusy(true);
    setError(null);
    try {
      if (requestId) startSession(await resetPassword({ requestId, code, password }));
      else setRequestId((await requestPasswordReset(email)).requestId);
    } catch (err) {
      setError(readFormError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout mood={busy ? "thinking" : showingPassword && requestId ? "sleepy" : "idle"} panelTitle={<>It happens to <em className="text-ember">everyone.</em></>}>
      <QuestionFlow
        step={requestId ? 1 : 0}
        total={2}
        title={requestId ? <>Set a new <em className="text-ember">password.</em></> : <>Forgot your <em className="text-ember">password?</em></>}
        note={
          requestId
            ? `If ${email.trim()} has an account, a 6-digit code is on its way.`
            : "Enter your account email and we'll send you a code."
        }
        error={errorFor("form")}
        canContinue={requestId ? code.length === 6 && password.length > 0 : email.trim().length > 0}
        busy={busy}
        onBack={requestId ? () => { setRequestId(""); setError(null); } : undefined}
        onContinue={handleContinue}
      >
        {requestId ? (
          <>
            <TextField label="Code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} error={errorFor("code")} autoFocus />
            <PasswordField label="New password" onVisibleChange={setShowingPassword} autoComplete="new-password" maxLength={128} hint="At least 10 characters. You'll be signed out on other devices." value={password} onChange={(e) => setPassword(e.target.value)} error={errorFor("password")} />
          </>
        ) : (
          <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errorFor("email")} autoFocus />
        )}
      </QuestionFlow>
      <p className="mt-8 pt-6 border-t border-line font-body text-[14px] text-muted">
        <Link to="/login" className="text-fg underline underline-offset-4">Back to sign in</Link>
      </p>
    </AuthLayout>
  );
}
