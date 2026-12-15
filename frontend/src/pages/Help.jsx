import { useState } from "react";
import { useAuth } from "../context/useAuth";
import { submitContactMessage } from "../services/contact.service";
import AppShell from "../components/AppShell.jsx";

export default function Help({ onNavigate }) {
  const { user, logout } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError("Please fill in your name, email, subject, and message.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSuccess(
        res.message || "Your message has been sent. We'll follow up by email."
      );
      setSubject("");
      setMessage("");
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Could not send your message right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      activePage="help"
      onNavigate={onNavigate}
      user={user}
      onLogout={logout}
      maxWidthClass="max-w-4xl"
      headerLeft={
        <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
          Support &amp; Contact
        </span>
      }
    >
      <div>
        <h1 className="font-headline text-headline-lg-mobile sm:text-headline-md text-light-on-surface dark:text-dark-on-surface mb-gutter-xs">
          Help &amp; Support
        </h1>
        <p className="font-body text-body-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
          Questions about microphone permissions, account exports, or evaluation
          feedback? Send us a message.
        </p>
      </div>

      <article className="bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg sm:p-gutter-xl shadow-sm">
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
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

          {success && (
            <div
              role="status"
              className="p-gutter-md rounded-md bg-light-surface-secondary dark:bg-dark-surface-secondary border border-success flex items-start gap-gutter-sm"
            >
              <span
                className="material-symbols-outlined text-title-md text-success shrink-0"
                aria-hidden="true"
              >
                check_circle
              </span>
              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                {success}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Full name
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-gutter-md py-gutter-sm rounded-[10px] bg-light-surface dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Email address
              </span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-title-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary absolute left-gutter-md pointer-events-none"
                  aria-hidden="true"
                >
                  mail
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-gutter-md py-gutter-sm rounded-[10px] bg-light-surface dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
            </label>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Subject
            </span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Microphone permission on Android Chrome"
              className="w-full px-gutter-md py-gutter-sm rounded-[10px] bg-light-surface dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Message
              </span>
              <span className="font-mono text-mono-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary tabular-nums">
                {message.length} / 2000
              </span>
            </div>
            <textarea
              rows={5}
              maxLength={2000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your question or issue..."
              className="w-full px-gutter-md py-gutter-sm rounded-[10px] bg-light-surface dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </label>

          <div className="flex justify-end pt-gutter-xs">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change disabled:opacity-50"
            >
              <span>
                {submitting ? "Sending..." : "Send Support Message"}
              </span>
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                send
              </span>
            </button>
          </div>
        </form>
      </article>
    </AppShell>
  );
}
