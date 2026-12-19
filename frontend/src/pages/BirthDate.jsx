import { useState } from "react";
import { useAuth } from "../context/useAuth";
import { saveBirthDate } from "../services/user.service";
import AuthLayout from "../components/AuthLayout";
import QuestionFlow from "../components/QuestionFlow";
import { field } from "../components/app/styles";
import { readFormError } from "../utils/formError";
import usePageMeta from "../utils/usePageMeta";

const twoDigits = (n) => String(n).padStart(2, "0");
const thisYear = new Date().getFullYear();

const PARTS = [
  { key: "day", label: "Day", autoComplete: "bday-day", options: Array.from({ length: 31 }, (_, i) => ({ value: twoDigits(i + 1), label: i + 1 })) },
  {
    key: "month",
    label: "Month",
    autoComplete: "bday-month",
    options: Array.from({ length: 12 }, (_, i) => ({ value: twoDigits(i + 1), label: new Date(2000, i, 1).toLocaleDateString("en-IN", { month: "long" }) })),
  },
  { key: "year", label: "Year", autoComplete: "bday-year", options: Array.from({ length: 101 }, (_, i) => ({ value: String(thisYear - i), label: thisYear - i })) },
];

/** The chosen day, or null while it is incomplete or doesn't exist (31 February). */
const readDate = ({ day, month, year }) => {
  if (!day || !month || !year) return null;
  const date = new Date(`${year}-${month}-${day}T00:00:00Z`);
  return date.getUTCDate() === Number(day) && date <= new Date() ? date : null;
};

/** Asked once, right after the terms. The server refuses a second answer. */
export default function BirthDate() {
  usePageMeta({ title: "Date of birth", noindex: true });
  const { updateUser, logout } = useAuth();
  const [parts, setParts] = useState({ day: "", month: "", year: "" });
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const date = readDate(parts);
  const complete = parts.day && parts.month && parts.year;

  const handleContinue = async () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setBusy(true);
    setError("");
    try {
      updateUser((await saveBirthDate(`${parts.year}-${parts.month}-${parts.day}`)).user);
    } catch (err) {
      setError(readFormError(err).message);
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      mood={busy ? "thinking" : "listening"}
      panelTitle={<>When&apos;s your <em className="text-ember">day?</em></>}
      panelNote="SpeakForge is for people who are 18 or older."
      topLeft={
        <button type="button" onClick={logout} className="font-label text-[14px] text-muted hover:text-fg transition-colors">
          Sign out
        </button>
      }
    >
      <QuestionFlow
        step={confirming ? 1 : 0}
        total={2}
        title={
          confirming ? (
            <><em className="text-ember">{date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}.</em> Is that right?</>
          ) : (
            <>When were you <em className="text-ember">born?</em></>
          )
        }
        note={confirming ? "Check it once more. You can't change it later." : "We use it to check your age and to wish you on your birthday. It's encrypted, and other users never see it."}
        error={error || (complete && !date ? "That date doesn't exist. Check the day and month." : "")}
        canContinue={Boolean(date)}
        busy={busy}
        continueLabel={confirming ? "Yes, save it" : "Continue"}
        onBack={confirming ? () => { setConfirming(false); setError(""); } : undefined}
        onContinue={handleContinue}
      >
        {!confirming && (
          <div className="grid grid-cols-[1fr_1.6fr_1.2fr] gap-3">
            {PARTS.map(({ key, label, autoComplete, options }) => (
              <label key={key} className="flex flex-col gap-2 font-label text-[13px] text-fg">
                {label}
                <select value={parts[key]} autoComplete={autoComplete} onChange={(e) => setParts((prev) => ({ ...prev, [key]: e.target.value }))} className={field}>
                  <option value="" disabled />
                  {options.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        )}
      </QuestionFlow>
    </AuthLayout>
  );
}
