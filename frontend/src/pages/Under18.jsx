import { useState } from "react";
import { useAuth } from "../context/useAuth";
import { submitContactMessage } from "../services/contact.service";
import { deleteMyAccount } from "../services/user.service";
import AuthLayout from "../components/AuthLayout";
import { Note } from "../components/app/ui";
import { btn } from "../components/app/styles";
import { formatDate } from "../utils/formatDate";
import { readFormError } from "../utils/formError";
import usePageMeta from "../utils/usePageMeta";

/** Shown instead of the app until the saved birth date makes the user 18. The server blocks them too. */
export default function Under18() {
  usePageMeta({ title: "Come back soon", noindex: true });
  const { user, logout } = useAuth();
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(readFormError(err).message);
    } finally {
      setBusy(false);
    }
  };

  const askForCorrection = () =>
    run(async () => {
      await submitContactMessage({
        name: user.name,
        email: user.email,
        subject: "Wrong date of birth",
        message: "I typed the wrong date of birth. Please reset it so I can enter it again.",
      });
      setSent(true);
    });

  const deleteAccount = () => {
    if (!window.confirm("Delete your account? This can't be undone.")) return;
    run(async () => {
      await deleteMyAccount();
      logout();
    });
  };

  return (
    <AuthLayout mood="sleepy" panelTitle={<>Good things <em className="text-ember">take time.</em></>}>
      <h1 className="font-serif text-[40px] sm:text-[52px] leading-[1.05] tracking-[-0.01em] text-balance">
        See you on <em className="text-ember">{formatDate(user.adultFrom)}.</em>
      </h1>
      <p className="mt-4 font-body text-[16px] leading-relaxed text-muted">
        SpeakForge is only for people who are 18 or older. Your account opens by itself on that day.
      </p>
      <div className="mt-8 flex flex-col gap-4">
        {error && <Note>{error}</Note>}
        {sent && <Note tone="success">Message sent. We&apos;ll check it and reply to {user.email}.</Note>}
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={logout} className={btn.primary}>Sign out</button>
          {!sent && (
            <button type="button" onClick={askForCorrection} disabled={busy} className={`${btn.ghost} !h-11`}>
              I typed the wrong date
            </button>
          )}
          <button type="button" onClick={deleteAccount} disabled={busy} className={`${btn.quiet} !h-11`}>Delete my account</button>
        </div>
      </div>
    </AuthLayout>
  );
}
