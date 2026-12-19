import { useState } from "react";
import { useAuth } from "../context/useAuth";
import { updateMyProfile } from "../services/user.service";
import AuthLayout from "../components/AuthLayout";
import Avatar from "../components/brand/Avatar";
import QuestionFlow from "../components/QuestionFlow";
import { Choices, Scale, StateSelect, TextField } from "../components/app/form";
import { GOALS, OCCUPATIONS, SELF_RATINGS } from "../utils/profileOptions";
import { readFormError } from "../utils/formError";
import usePageMeta from "../utils/usePageMeta";

const choiceStep = (field, title, label, options) => ({
  fields: [field],
  title,
  render: ({ values, set }) => <Choices label={label} options={options} value={values[field]} onChange={(v) => set(field, v)} />,
});

const RATING_TITLES = {
  selfUnderstanding: <>How well do you <em className="text-ember">understand</em> English?</>,
  selfSpeaking: <>And how well do you <em className="text-ember">speak</em> it?</>,
  selfConfidence: <>How <em className="text-ember">confident</em> do you feel while speaking?</>,
};

const STEPS = [
  {
    fields: ["name"],
    title: <>What should we <em className="text-ember">call you?</em></>,
    render: ({ values, set, errorFor }) => (
      <TextField label="Your name" autoComplete="name" maxLength={60} value={values.name} onChange={(e) => set("name", e.target.value)} error={errorFor("name")} />
    ),
  },
  {
    fields: ["phone"],
    optional: true,
    ready: (values) => values.phone.replace(/\D/g, "").length >= 10,
    title: <>Your mobile <em className="text-ember">number?</em></>,
    note: "Optional. It's encrypted in our database and never shown to other users.",
    render: ({ values, set, errorFor }) => (
      <TextField label="Mobile number" type="tel" autoComplete="tel-national" maxLength={16} placeholder="98765 43210" value={values.phone} onChange={(e) => set("phone", e.target.value)} error={errorFor("phone")} />
    ),
  },
  {
    fields: ["state", "city"],
    title: <>Where do you <em className="text-ember">live?</em></>,
    render: ({ values, set, errorFor }) => (
      <>
        <StateSelect value={values.state} onChange={(v) => set("state", v)} error={errorFor("state")} />
        <TextField label="City" autoComplete="address-level2" maxLength={60} value={values.city} onChange={(e) => set("city", e.target.value)} error={errorFor("city")} />
      </>
    ),
  },
  choiceStep("occupation", <>What do you <em className="text-ember">do</em> right now?</>, "Occupation", OCCUPATIONS),
  choiceStep("goal", <>What are you <em className="text-ember">practicing</em> for?</>, "Goal", GOALS),
  ...SELF_RATINGS.map(({ field, label, low, high }) => ({
    fields: [field],
    title: RATING_TITLES[field],
    note: "There's no wrong answer. It's your starting point.",
    render: ({ values, set }) => <Scale label={label} low={low} high={high} value={values[field]} onChange={(v) => set(field, v)} />,
  })),
];

export default function Onboarding() {
  usePageMeta({ title: "Welcome", noindex: true });
  const { user, updateUser } = useAuth();
  const [step, setStep] = useState(0);
  const [values, setValues] = useState({ name: user.name || "", phone: "", state: "", city: "", occupation: "", goal: "" });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [finished, setFinished] = useState(null);

  if (finished) {
    return (
      <AuthLayout mood="happy" panelTitle={<>All set. <em className="text-ember">Let&apos;s talk.</em></>}>
        <Avatar user={finished} size={88} />
        <h1 className="mt-6 font-serif text-[42px] sm:text-[52px] leading-[1.05]">
          You&apos;re <em className="text-ember break-all">@{finished.username}</em>
        </h1>
        <p className="mt-3 font-body text-[15px] text-muted">You can change your username and details anytime on your profile.</p>
        <button type="button" onClick={() => updateUser(finished)} className="mt-8 h-12 px-6 rounded-full bg-ember text-ink font-label text-[15px] font-medium">
          Go to my dashboard
        </button>
      </AuthLayout>
    );
  }

  const current = STEPS[step];
  const set = (field, value) => {
    setError(null);
    setValues((prev) => ({ ...prev, [field]: value }));
  };
  const errorFor = (field) => (error?.field === field ? error.message : "");
  const goTo = (next) => {
    setError(null);
    setStep(next);
  };

  // Everything is saved together at the end, so closing the page midway stores nothing.
  const handleContinue = async () => {
    if (step < STEPS.length - 1) {
      goTo(step + 1);
      return;
    }
    setBusy(true);
    try {
      setFinished((await updateMyProfile(values)).user);
    } catch (err) {
      const problem = readFormError(err);
      setError(problem);
      const at = STEPS.findIndex((s) => s.fields.includes(problem.field));
      if (at >= 0) setStep(at);
    } finally {
      setBusy(false);
    }
  };

  const shownInline = current.fields.includes(error?.field);

  return (
    <AuthLayout
      mood={busy ? "thinking" : "listening"}
      panelTitle={<>Let&apos;s get to <em className="text-ember">know you.</em></>}
      panelNote="A few quick questions so your practice fits you."
    >
      <QuestionFlow
        step={step}
        total={STEPS.length}
        title={current.title}
        note={current.note}
        error={error && !shownInline ? error.message : ""}
        canContinue={current.ready ? current.ready(values) : current.fields.every((field) => values[field])}
        busy={busy}
        continueLabel={step === STEPS.length - 1 ? "Finish" : "Continue"}
        onBack={step > 0 ? () => goTo(step - 1) : undefined}
        onSkip={current.optional ? () => { set(current.fields[0], ""); goTo(step + 1); } : undefined}
        onContinue={handleContinue}
      >
        {current.render({ values, set, errorFor })}
      </QuestionFlow>
    </AuthLayout>
  );
}
