import { useEffect, useState } from "react";
import { useAuth } from "../context/useAuth";
import { changeMyPassword, getMyProfile, updateMyProfile } from "../services/user.service";
import AppShell from "../components/AppShell.jsx";
import AvatarPicker from "../components/AvatarPicker";
import { Choices, PasswordField, Scale, StateSelect, TextField } from "../components/app/form";
import { Card, Item, Note, PageHead, Skeleton } from "../components/app/ui";
import { btn } from "../components/app/styles";
import { FEEDBACK_LANGUAGES, GOALS, OCCUPATIONS, SELF_RATINGS } from "../utils/profileOptions";
import { formatDate } from "../utils/formatDate";
import { readFormError } from "../utils/formError";

function Section({ title, sub, children }) {
  return (
    <Card as="section" className="p-6 sm:p-8 flex flex-col gap-5">
      <div>
        <h2 className="font-serif text-[28px] leading-none text-fg">{title}</h2>
        {sub && <p className="mt-2 font-body text-[14px] text-muted">{sub}</p>}
      </div>
      {children}
    </Card>
  );
}

function Question({ label, children }) {
  return (
    <div className="flex flex-col gap-2.5">
      <span className="font-label text-[13px] text-fg">{label}</span>
      {children}
    </div>
  );
}

function PasswordSection() {
  const { user, startSession } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const errorFor = (field) => (error?.field === field ? error.message : "");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const { token } = await changeMyPassword(currentPassword, newPassword);
      startSession({ token, user });
      setCurrentPassword("");
      setNewPassword("");
      setSaved(true);
    } catch (err) {
      setError(readFormError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section title="Password" sub="Changing it signs you out on every other device.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {errorFor("form") && <Note>{errorFor("form")}</Note>}
        {saved && <Note tone="success">Password changed.</Note>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <PasswordField label="Current password" autoComplete="current-password" maxLength={128} required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} error={errorFor("currentPassword")} />
          <PasswordField label="New password" autoComplete="new-password" maxLength={128} required hint="At least 10 characters." value={newPassword} onChange={(e) => setNewPassword(e.target.value)} error={errorFor("newPassword")} />
        </div>
        <button type="submit" disabled={busy} className={`${btn.ghost} self-start`}>
          {busy ? "Changing…" : "Change password"}
        </button>
      </form>
    </Section>
  );
}

export default function Profile({ onNavigate }) {
  const { user, logout, updateUser } = useAuth();
  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    getMyProfile()
      .then(({ profile }) => active && setForm(profile))
      .catch((err) => active && setError(readFormError(err, "We couldn't load your profile.")));
    return () => {
      active = false;
    };
  }, []);

  const set = (field, value) => {
    setSaved(false);
    setError(null);
    setForm((prev) => ({ ...prev, [field]: value }));
  };
  const errorFor = (field) => (error?.field === field ? error.message : "");
  const bind = (field) => ({
    value: form[field],
    onChange: (e) => set(field, e.target.value),
    error: errorFor(field),
  });

  const save = async (changes) => {
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const { user: updated } = await updateMyProfile(changes);
      updateUser(updated);
      setSaved(true);
    } catch (err) {
      setError(readFormError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell activePage="profile" onNavigate={onNavigate} user={user} onLogout={logout} headerLeft={<span>Profile</span>} maxWidthClass="max-w-3xl">
      <PageHead eyebrow="Profile" title={<>This is <em className="text-ember">you.</em></>} />

      {!form ? (
        <Item>{error ? <Note>{error.message}</Note> : <Skeleton className="h-64 !rounded-[24px]" />}</Item>
      ) : (
        <>
          <Item>
            <AvatarPicker user={user} busy={busy} onSave={(avatarSeed) => save({ avatarSeed })} />
          </Item>

          <Item>
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                save(form);
              }}
              className="flex flex-col gap-6"
            >
              <Section title="Details">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <TextField label="Name" autoComplete="name" maxLength={60} {...bind("name")} />
                  <TextField label="Username" autoCapitalize="none" spellCheck={false} maxLength={20} {...bind("username")} />
                  <TextField label="Sign-in email" value={form.email} disabled hint="This can't be changed." />
                  <TextField label="Date of birth" value={formatDate(form.birthDate)} disabled hint="This can't be changed. Wrong date? Write to us from Help." />
                  <TextField label="Extra email (optional)" type="email" hint="For contact only. You can't sign in with it." {...bind("altEmail")} />
                  <TextField label="Mobile number (optional)" type="tel" maxLength={16} {...bind("phone")} />
                  <TextField label="City" maxLength={60} {...bind("city")} />
                  <StateSelect value={form.state} onChange={(v) => set("state", v)} error={errorFor("state")} />
                </div>
              </Section>

              <Section title="About you">
                <Question label="What you do">
                  <Choices label="What you do" options={OCCUPATIONS} value={form.occupation} onChange={(v) => set("occupation", v)} />
                </Question>
                <Question label="Practicing for">
                  <Choices label="Practicing for" options={GOALS} value={form.goal} onChange={(v) => set("goal", v)} />
                </Question>
                {SELF_RATINGS.map(({ field, label, low, high }) => (
                  <Question key={field} label={label}>
                    <Scale label={label} low={low} high={high} value={form[field]} onChange={(v) => set(field, v)} />
                  </Question>
                ))}
              </Section>

              <Section title="Feedback language" sub="Your feedback is always in English. Pick a language to also get it in, for every new answer.">
                <Choices
                  label="Feedback language"
                  options={FEEDBACK_LANGUAGES.map(({ value, label }) => ({ value, label }))}
                  value={form.feedbackLanguage || "en"}
                  onChange={(v) => set("feedbackLanguage", v)}
                />
              </Section>

              {error && <Note>{error.message}</Note>}
              {saved && <Note tone="success">Saved.</Note>}
              <button type="submit" disabled={busy} className={`${btn.ember} self-end`}>
                {busy ? "Saving…" : "Save changes"}
              </button>
            </form>
          </Item>

          <Item>
            {form.hasPassword ? (
              <PasswordSection />
            ) : (
              <Section title="Password" sub="You sign in with Google. To add a password too, sign out and choose “Forgot password?” on the sign-in page." />
            )}
          </Item>
        </>
      )}
    </AppShell>
  );
}
