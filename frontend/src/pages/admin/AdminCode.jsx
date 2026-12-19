import { useState } from "react";
import { Link } from "react-router";
import AuthLayout from "../../components/AuthLayout";
import QuestionFlow from "../../components/QuestionFlow";
import { TextField } from "../../components/app/form";
import { useAuth } from "../../context/useAuth";
import { requestAdminCode, startAdminSession } from "../../services/admin.service";
import { readFormError } from "../../utils/formError";
import usePageMeta from "../../utils/usePageMeta";

export default function AdminCode({ onUnlock }) {
  usePageMeta({ title: "Admin", noindex: true });
  const { user } = useAuth();
  const [requestId, setRequestId] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleContinue = async () => {
    setBusy(true);
    setError("");
    try {
      if (requestId) {
        await startAdminSession(requestId, code);
        onUnlock();
        return;
      }
      setRequestId((await requestAdminCode()).requestId);
    } catch (err) {
      setError(readFormError(err).message);
    }
    setBusy(false);
  };

  const handleBack = () => {
    setRequestId("");
    setCode("");
    setError("");
  };

  return (
    <AuthLayout mood={busy ? "thinking" : "idle"} panelTitle={<>The <em className="text-ember">control room.</em></>} panelNote="Everything opened or changed here is written to the activity log.">
      <QuestionFlow
        step={requestId ? 1 : 0}
        total={2}
        title={requestId ? <>Enter your <em className="text-ember">code.</em></> : <>Confirm it's <em className="text-ember">you.</em></>}
        note={requestId ? `We sent a 6-digit code to ${user.email}.` : `Admin needs a fresh code every time. We'll email it to ${user.email}.`}
        error={requestId ? "" : error}
        canContinue={!requestId || code.length === 6}
        busy={busy}
        continueLabel={requestId ? "Open admin" : "Send code"}
        onBack={requestId ? handleBack : undefined}
        onContinue={handleContinue}
      >
        {requestId && (
          <TextField label="Code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} error={error} autoFocus />
        )}
      </QuestionFlow>
      <p className="mt-8 pt-6 border-t border-line font-body text-[14px] text-muted">
        <Link to="/dashboard" className="text-fg underline underline-offset-4">Back to the app</Link>
      </p>
    </AuthLayout>
  );
}
