import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../context/useAuth";
import { requestSignup, verifySignup } from "../services/auth.service";
import AuthLayout from "../components/AuthLayout";
import QuestionFlow from "../components/QuestionFlow";
import { PasswordField, TextField } from "../components/app/form";
import { readFormError } from "../utils/formError";
import usePageMeta from "../utils/usePageMeta";

const STEPS = ["name", "email", "password", "code"];

export default function Signup() {
  usePageMeta({ title: "Create account", noindex: true });
  const { startSession } = useAuth();
  const [step, setStep] = useState(0);
  const [values, setValues] = useState({ name: "", email: "", password: "", code: "" });
  const [requestId, setRequestId] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [showingPassword, setShowingPassword] = useState(false);
  const current = STEPS[step];

  const goTo = (next) => {
    setError(null);
    setStep(next);
  };

  const bind = (field) => ({
    value: values[field],
    onChange: (e) => {
      setError(null);
      setValues((prev) => ({ ...prev, [field]: e.target.value }));
    },
    error: error?.field === field ? error.message : "",
    autoFocus: true,
  });

  const handleContinue = async () => {
    if (current === "name" || current === "email") {
      goTo(step + 1);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (current === "password") {
        const { name, email, password } = values;
        const data = await requestSignup({ name, email, password });
        setRequestId(data.requestId);
        setValues((prev) => ({ ...prev, code: "" }));
        setStep(step + 1);
      } else {
        startSession(await verifySignup(requestId, values.code));
      }
    } catch (err) {
      const problem = readFormError(err);
      setError(problem);
      // Go back to the question the message is about, so it shows under that input.
      const at = STEPS.indexOf(problem.field);
      if (at >= 0) setStep(at);
    } finally {
      setBusy(false);
    }
  };

  const questions = {
    name: {
      title: <>What should we <em className="text-ember">call you?</em></>,
      body: <TextField label="Your name" autoComplete="name" maxLength={60} {...bind("name")} />,
    },
    email: {
      title: <>And your <em className="text-ember">email?</em></>,
      note: "We'll send a 6-digit code to make sure it's really yours.",
      body: <TextField label="Email" type="email" autoComplete="email" maxLength={150} {...bind("email")} />,
    },
    password: {
      title: <>Choose a <em className="text-ember">password.</em></>,
      body: (
        <PasswordField
          label="Password"
          onVisibleChange={setShowingPassword}
          autoComplete="new-password"
          maxLength={128}
          hint="At least 10 characters. A short sentence works well."
          {...bind("password")}
        />
      ),
    },
    code: {
      title: <>Check your <em className="text-ember">inbox.</em></>,
      note: `Enter the 6-digit code we sent to ${values.email.trim()}. It works for 10 minutes. No email? Look in spam, or go back and continue again for a new code.`,
      body: <TextField label="Code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} {...bind("code")} />,
    },
  };
  const question = questions[current];

  return (
    <AuthLayout
      mood={busy ? "thinking" : showingPassword && current === "password" ? "sleepy" : "wave"}
      panelTitle={<>First, the <em className="text-ember">introductions.</em></>}
      panelNote="Four quick steps and your account is ready."
    >
      <QuestionFlow
        step={step}
        total={STEPS.length}
        title={question.title}
        note={question.note}
        error={error?.field === "form" ? error.message : ""}
        canContinue={values[current].trim().length > 0}
        busy={busy}
        onBack={step > 0 ? () => goTo(step - 1) : undefined}
        onContinue={handleContinue}
      >
        {question.body}
      </QuestionFlow>
      <p className="mt-8 pt-6 border-t border-line font-body text-[14px] text-muted">
        Already have an account?{" "}
        <Link to="/login" className="text-fg underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
