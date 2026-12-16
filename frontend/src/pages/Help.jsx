import { useState } from "react";
import { motion } from "motion/react";
import { Loader2, Plus, Send } from "lucide-react";
import { useAuth } from "../context/useAuth";
import { submitContactMessage } from "../services/contact.service";
import AppShell from "../components/AppShell.jsx";
import Mascot from "../components/brand/Mascot";
import { MASCOT_NAME } from "../components/brand/mascotName";
import { Bubble, Card, Item, Note, PageHead } from "../components/app/ui";
import { btn, field } from "../components/app/styles";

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

  const faqs = [
    { q: "The mic isn't working", a: "Click the lock icon next to the address bar, allow Microphone, then reload the page." },
    { q: "Where is my recording?", a: "Nowhere. Audio is processed in memory and thrown away. Only the transcript and scores are saved." },
    { q: "How do I get my data?", a: "Home → Your data → Download my data. You get everything as a JSON file." },
  ];

  return (
    <AppShell activePage="help" onNavigate={onNavigate} user={user} onLogout={logout} headerLeft={<span>Help</span>}>
      <PageHead eyebrow="Help" title={<>Stuck on something? <em className="text-ember">Ask us.</em></>} />

      <Item className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5 flex flex-col gap-3">
          {faqs.map((f, i) => (
            <motion.details
              key={f.q}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.07 }}
              className="group rounded-[20px] bg-card border border-line px-5 py-4 open:pb-5"
            >
              <summary className="flex items-center justify-between gap-3 cursor-pointer list-none font-label text-[15px] font-medium text-fg [&::-webkit-details-marker]:hidden">
                {f.q}
                <Plus size={17} className="text-muted shrink-0 transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="mt-3 font-body text-[14px] leading-relaxed text-muted">{f.a}</p>
            </motion.details>
          ))}
          <div className="mt-3 flex items-end gap-3 px-1">
            <Mascot mood={success ? "happy" : submitting ? "thinking" : "idle"} size={64} title={MASCOT_NAME} />
            <Bubble className="mb-6">{success ? "Got it. We'll reply by email." : "Not here? Write to us. A real person reads it."}</Bubble>
          </div>
        </div>

        <Card className="lg:col-span-7 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {error && <Note>{error}</Note>}
            {success && <Note tone="success">{success}</Note>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-2">
                <span className="font-label text-[13px] text-fg">Name</span>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className={field} />
              </label>
              <label className="flex flex-col gap-2">
                <span className="font-label text-[13px] text-fg">Email</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={field} />
              </label>
            </div>

            <label className="flex flex-col gap-2">
              <span className="font-label text-[13px] text-fg">Subject</span>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Mic not working on Android Chrome"
                className={field}
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="flex items-center justify-between font-label text-[13px] text-fg">
                Message
                <span className="font-mono text-[11.5px] text-muted tabular-nums">{message.length} / 2000</span>
              </span>
              <textarea
                rows={6}
                maxLength={2000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what happened…"
                className={`${field} h-auto py-3 resize-y`}
              />
            </label>

            <div className="flex justify-end">
              <button type="submit" disabled={submitting} className={btn.primary}>
                {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />}
                {submitting ? "Sending…" : "Send message"}
              </button>
            </div>
          </form>
        </Card>
      </Item>
    </AppShell>
  );
}
