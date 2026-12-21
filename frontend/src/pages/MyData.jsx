import { Link } from "react-router";
import { ArrowLeft, FileJson, Printer } from "lucide-react";
import Wordmark from "../components/brand/Wordmark";
import { Skeleton } from "../components/app/ui";
import { getMyData, saveDataFile } from "../services/user.service";
import { formatDate } from "../utils/formatDate";
import { GOALS, OCCUPATIONS } from "../utils/profileOptions";
import useLoad from "../utils/useLoad";
import usePageMeta from "../utils/usePageMeta";

const labelOf = (options, value) => options.find((o) => o.value === value)?.label || value || "—";
const show = (value) => (value === null || value === undefined || value === "" ? "—" : value);
const rating = (value) => (value ? `${value} / 10` : "—");
const capital = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : "—");

const SCORES = [
  ["clarity", "Clarity"],
  ["grammar", "Grammar"],
  ["vocabulary", "Vocabulary"],
  ["fluency", "Fluency"],
  ["confidence", "Confidence"],
];

// Fixed colours, not theme colours, so the report and its PDF look the same in light and dark mode.
const C = {
  ink: "#16130f",
  muted: "#675f54",
  line: "#ddd3c2",
  card: "#fbf8f3",
  soft: "#f1ebe0",
};

const tone = (score) =>
  score >= 70
    ? "bg-[#d7e5dc] text-[#2f5d50]"
    : score >= 50
      ? "bg-[#fbe7b8] text-[#7a5200]"
      : "bg-[#f9d9c9] text-[#b83e17]";

function ScoreChip({ score }) {
  if (typeof score !== "number") return "—";
  return <span className={`inline-grid place-items-center min-w-9 h-7 px-2 rounded-lg font-mono text-[12.5px] font-semibold ${tone(score)}`}>{score}</span>;
}

function Eyebrow({ children }) {
  return (
    <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#675f54]">
      <span className="w-1.5 h-1.5 rounded-full bg-[#e8552a]" />
      {children}
    </p>
  );
}

function Section({ eyebrow, title, note, children }) {
  return (
    <section className="mt-5 rounded-[24px] border p-6 sm:p-8 break-inside-avoid-page" style={{ background: C.card, borderColor: C.line }}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="mt-2 font-serif text-[26px] leading-tight">{title}</h2>
      {note && <p className="mt-1 text-[13.5px]" style={{ color: C.muted }}>{note}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Table({ head, rows, empty = "Nothing here." }) {
  if (rows.length === 0) return <p className="text-[14px]" style={{ color: C.muted }}>{empty}</p>;
  return (
    <div className="overflow-x-auto print:overflow-visible">
      <table className="w-full border-collapse text-[13.5px]">
        {head && (
          <thead>
            <tr>
              {head.map((cell) => (
                <th key={cell} scope="col" className="text-left font-mono text-[10.5px] uppercase tracking-[0.12em] font-medium border-b py-2.5 pr-4 whitespace-nowrap" style={{ color: C.muted, borderColor: C.line }}>
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="break-inside-avoid">
              {row.map((cell, j) =>
                !head && j === 0 ? (
                  <th key={j} scope="row" className="text-left font-normal border-b py-2.5 pr-6 align-top w-[40%]" style={{ color: C.muted, borderColor: C.soft }}>
                    {cell}
                  </th>
                ) : (
                  <td key={j} className="border-b py-2.5 pr-4 align-top break-words" style={{ borderColor: C.soft }}>
                    {cell}
                  </td>
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function List({ title, items }) {
  if (!items?.length) return null;
  return (
    <div className="rounded-2xl p-4" style={{ background: C.soft }}>
      <p className="font-mono text-[10.5px] uppercase tracking-[0.12em]" style={{ color: C.muted }}>{title}</p>
      <ul className="mt-2 flex flex-col gap-1.5 text-[13px] leading-relaxed">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2">
            <span className="mt-[8px] w-1 h-1 rounded-full bg-[#e8552a] shrink-0" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-[20px] border p-5" style={{ background: C.card, borderColor: C.line }}>
      <p className="font-serif text-[40px] leading-none tabular-nums">{value}</p>
      <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.12em]" style={{ color: C.muted }}>{label}</p>
    </div>
  );
}

function Report({ data }) {
  const { account, profile, practiceSessions: sessions, helpMessages, reviews } = data;
  const scores = sessions.map((s) => s.evaluation?.overallScore).filter((n) => typeof n === "number");
  const average = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;

  return (
    <article className="max-w-[900px] mx-auto px-5 sm:px-8 py-8 print:p-0">
      <header className="relative overflow-hidden rounded-[28px] bg-[#16130f] text-[#f4efe6] p-7 sm:p-10 break-inside-avoid">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="text-[24px]">
            <Wordmark />
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#f4efe6]/55">Your data report</span>
        </div>
        <h1 className="mt-10 font-serif text-[40px] sm:text-[52px] leading-[1.02] max-w-[15ch]">
          Everything we keep, <em className="text-[#e8552a]">in one place.</em>
        </h1>
        <div className="mt-8 flex flex-wrap gap-x-10 gap-y-3 text-[14px]">
          <p>
            <span className="block font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#f4efe6]/50">For</span>
            {profile.name}
          </p>
          <p>
            <span className="block font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#f4efe6]/50">Made on</span>
            {formatDate(data.exportedAt)}
          </p>
          <p>
            <span className="block font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#f4efe6]/50">Voice recordings kept</span>
            None, ever
          </p>
        </div>
        <div className="pointer-events-none absolute -right-20 -bottom-24 w-72 h-72 rounded-full border border-[#f4efe6]/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-6 -bottom-10 w-40 h-40 rounded-full border border-[#f4efe6]/10" aria-hidden="true" />
      </header>

      <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 break-inside-avoid">
        <Stat label="Answers" value={sessions.length} />
        <Stat label="Average score" value={average ?? "—"} />
        <Stat label="Best score" value={scores.length ? Math.max(...scores) : "—"} />
        <Stat label="Longest streak" value={`${account.longestStreak}d`} />
      </div>

      <Section eyebrow="About" title="What this report is">
        <div className="text-[14.5px] leading-relaxed flex flex-col gap-3 max-w-[68ch]">
          <p>
            SpeakForge is a speaking coach. You answer an interview question out loud, and you get a transcript, scores and tips to
            say it better. This report shows everything we keep about you.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3">
            <div className="rounded-2xl p-4" style={{ background: C.soft }}>
              <p className="font-semibold">What we keep</p>
              <p className="mt-1 text-[13.5px]">
                Your account details, your welcome answers, and for every practice the question, what you said as text, your scores and
                feedback. Phone, extra email and date of birth are stored encrypted.
              </p>
            </div>
            <div className="rounded-2xl p-4 bg-[#f9d9c9]/60">
              <p className="font-semibold">What we never keep</p>
              <p className="mt-1 text-[13.5px]">Your voice recording. It is turned into text and then thrown away.</p>
            </div>
          </div>
          <p className="text-[13.5px]" style={{ color: C.muted }}>
            Change your details on the Profile page. Delete your account, and everything in this report, any time from your home page.
          </p>
        </div>
      </Section>

      <Section eyebrow="Profile" title="Your details">
        <Table
          rows={[
            ["Name", show(profile.name)],
            ["Username", show(profile.username)],
            ["Email", show(profile.email)],
            ["Extra email", show(profile.altEmail)],
            ["Phone", show(profile.phone)],
            ["Date of birth", profile.birthDate ? formatDate(profile.birthDate) : "—"],
            ["State and city", [profile.state, profile.city].filter(Boolean).join(", ") || "—"],
            ["What you do", labelOf(OCCUPATIONS, profile.occupation)],
            ["Your goal", labelOf(GOALS, profile.goal)],
            ["Understanding English (your rating)", rating(profile.selfUnderstanding)],
            ["Speaking English (your rating)", rating(profile.selfSpeaking)],
            ["Confidence (your rating)", rating(profile.selfConfidence)],
            ["Speaking level", capital(account.speakingLevel)],
            ["Plan", capital(account.plan)],
            ["Account made on", formatDate(account.createdAt)],
            ["Terms accepted", account.privacyAcceptedAt ? `Version ${account.termsAcceptedVersion}, ${formatDate(account.privacyAcceptedAt)}` : "—"],
          ]}
        />
      </Section>

      <Section eyebrow="Practice" title="All your answers" note="Newest first. Scores are out of 100.">
        <Table
          head={["Date", "Question", "Level", "Score", "Fillers"]}
          rows={sessions.map((s) => [
            <span key="d" className="whitespace-nowrap">{formatDate(s.createdAt)}</span>,
            s.prompt,
            capital(s.difficulty),
            <ScoreChip key="s" score={s.evaluation?.overallScore} />,
            s.evaluation?.fillerWordCount ?? 0,
          ])}
          empty="No answers yet."
        />
      </Section>

      {sessions.length > 0 && (
        <Section eyebrow="Feedback" title="Answer details" note="What you said and the feedback you got.">
          <div className="flex flex-col gap-4">
            {sessions.map((s, i) => (
              <div key={s._id} className="break-inside-avoid rounded-[20px] border p-5" style={{ borderColor: C.line, background: "#fffdf9" }}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.12em]" style={{ color: C.muted }}>
                      #{sessions.length - i} · {formatDate(s.createdAt)} · {capital(s.difficulty)}
                    </p>
                    <p className="mt-1.5 font-serif text-[19px] leading-snug">{s.prompt}</p>
                  </div>
                  <ScoreChip score={s.evaluation?.overallScore} />
                </div>
                <p className="mt-3 text-[13.5px] leading-relaxed border-l-2 border-[#e8552a] pl-3">{s.transcript}</p>
                <p className="mt-3 font-mono text-[11px]" style={{ color: C.muted }}>
                  {SCORES.map(([key, label]) => `${label} ${s.evaluation?.[key] ?? "—"}`).join("  ·  ")}
                </p>
                {s.evaluation?.summary && <p className="mt-3 text-[14px] leading-relaxed">{s.evaluation.summary}</p>}
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-2.5">
                  <List title="What worked" items={s.evaluation?.strengths} />
                  <List title="Work on" items={s.evaluation?.weaknesses} />
                  <List title="Say it better" items={s.evaluation?.suggestions} />
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      <Section eyebrow="Help" title="Messages to our team">
        <Table
          head={["Date", "Subject", "Message", "Status"]}
          rows={helpMessages.map((m) => [formatDate(m.createdAt), m.subject, m.message, capital(m.status)])}
          empty="You haven't written to us."
        />
      </Section>

      <Section eyebrow="Review" title="Your review">
        <Table
          head={["Date", "Stars", "Review", "On our website"]}
          rows={reviews.map((r) => [formatDate(r.updatedAt || r.createdAt), `${r.rating} / 5`, r.comment, r.isApproved ? "Yes" : "Not yet"])}
          empty="You haven't written a review."
        />
      </Section>

      <footer className="mt-5 rounded-[20px] px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-[12.5px] bg-[#16130f] text-[#f4efe6]/70 break-inside-avoid">
        <span className="text-[16px] text-[#f4efe6]">
          <Wordmark />
        </span>
        <span>Keep this report private. It has your personal details.</span>
      </footer>
    </article>
  );
}

/** Everything we store about the signed-in person, as a readable report they can save as a PDF. */
export default function MyData() {
  usePageMeta({ title: "Your data report", noindex: true });
  const { data, error } = useLoad(getMyData);

  return (
    // Always light, so the saved PDF looks the same in dark mode.
    <div className="min-h-screen bg-[#f4efe6] text-[#16130f] [print-color-adjust:exact] [-webkit-print-color-adjust:exact]">
      <div className="print:hidden sticky top-0 z-10 bg-[#16130f] text-[#f4efe6]">
        <div className="max-w-[860px] mx-auto px-6 sm:px-10 h-16 flex items-center justify-between gap-3">
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-[14px] hover:text-white">
            <ArrowLeft size={16} /> Back
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!data}
              onClick={() => saveDataFile(data)}
              title="The same data as a file for other apps"
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-[14px] text-[#f4efe6]/80 hover:text-white disabled:opacity-40"
            >
              <FileJson size={16} /> Technical copy
            </button>
            <button
              type="button"
              disabled={!data}
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-[#e8552a] text-[#16130f] font-medium text-[14px] disabled:opacity-40"
            >
              <Printer size={16} /> Save as PDF
            </button>
          </div>
        </div>
      </div>

      {data ? (
        <div>
          <Report data={data} />
          <p className="print:hidden max-w-[860px] mx-auto px-6 sm:px-10 pb-12 text-[13px] text-[#675f54]">
            To save it as a PDF, press Save as PDF and choose &ldquo;Save as PDF&rdquo; as the printer. The technical copy is the
            same data in a file other apps can read.
          </p>
        </div>
      ) : (
        <div role="status" aria-label="Preparing your report" className="max-w-[860px] mx-auto px-6 sm:px-10 py-10 flex flex-col gap-4">
          {error ? (
            <p className="text-[15px]">{error}</p>
          ) : (
            <>
              <Skeleton className="h-8 w-40 !bg-[#ebe4d6]" />
              <Skeleton className="h-10 w-72 !bg-[#ebe4d6]" />
              <Skeleton className="mt-6 h-48 w-full !bg-[#ebe4d6]" />
              <Skeleton className="h-64 w-full !bg-[#ebe4d6]" />
            </>
          )}
        </div>
      )}
    </div>
  );
}
