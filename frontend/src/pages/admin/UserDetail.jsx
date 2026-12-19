import { useCallback, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { Tag } from "../../components/admin/parts";
import { btn } from "../../components/app/styles";
import { Card, Item, Note, PageHead, Skeleton } from "../../components/app/ui";
import Avatar from "../../components/brand/Avatar";
import { getUser, updateUser } from "../../services/admin.service";
import { formatDate, formatDateTime } from "../../utils/formatDate";
import { readFormError } from "../../utils/formError";
import { GOALS, OCCUPATIONS } from "../../utils/profileOptions";
import useLoad from "../../utils/useLoad";

const labelOf = (options, value) => options.find((option) => option.value === value)?.label;
const outOfTen = (value) => value && `${value} out of 10`;

function Facts({ title, rows }) {
  return (
    <Card as="section" className="p-6">
      <h2 className="font-label text-[15px] font-medium text-fg">{title}</h2>
      <dl className="mt-3 font-body text-[14px]">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 border-t border-line py-2.5">
            <dt className="text-muted shrink-0">{label}</dt>
            <dd className="text-fg text-right min-w-0 break-words">{value || "Not given"}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export default function UserDetail() {
  const { id } = useParams();
  const { data: person, error, reload } = useLoad(useCallback(() => getUser(id), [id]));
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = async (question, changes) => {
    if (!window.confirm(question)) return;
    setBusy(true);
    setActionError("");
    try {
      await updateUser(id, changes);
      await reload();
    } catch (err) {
      setActionError(readFormError(err).message);
    } finally {
      setBusy(false);
    }
  };

  const back = (
    <Item>
      <Link to="/admin/users" className={`${btn.quiet} -ml-3`}>
        <ArrowLeft size={16} /> All users
      </Link>
    </Item>
  );

  if (!person) {
    return (
      <>
        {back}
        <Item>{error ? <Note>{error}</Note> : <Skeleton className="h-64 !rounded-[24px]" />}</Item>
      </>
    );
  }

  const isPro = person.plan === "pro";
  const otherPlan = isPro ? "Free" : "Pro";
  const askActive = person.isActive
    ? `Disable ${person.name}? They can't use SpeakForge until you enable them again.`
    : `Enable ${person.name} again?`;

  return (
    <>
      {back}
      <PageHead eyebrow={person.username ? `@${person.username}` : "No username yet"} title={person.name} right={<Avatar user={person} size={72} />} />

      <Item>
        <Card className="p-5 flex flex-wrap items-center gap-3">
          <Tag tone={isPro ? "ember" : "plain"}>{isPro ? "Pro" : "Free"}</Tag>
          <Tag tone={person.isActive ? "good" : "bad"}>{person.isActive ? "Active" : "Disabled"}</Tag>
          {person.isAdmin && <Tag>Admin</Tag>}
          <div className="sm:ml-auto flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={() => change(`Move ${person.name} to ${otherPlan}?`, { plan: otherPlan.toLowerCase() })} className={btn.ghost}>
              Move to {otherPlan}
            </button>
            {person.birthDate && (
              <button type="button" disabled={busy} onClick={() => change(`Ask ${person.name} for the date of birth again? The saved one is removed.`, { resetBirthDate: true })} className={btn.ghost}>
                Reset birth date
              </button>
            )}
            {!person.isAdmin && (
              <button type="button" disabled={busy} onClick={() => change(askActive, { isActive: !person.isActive })} className={person.isActive ? btn.danger : btn.ghost}>
                {person.isActive ? "Disable account" : "Enable account"}
              </button>
            )}
          </div>
        </Card>
      </Item>
      {actionError && <Note>{actionError}</Note>}

      <Item className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <Facts
          title="Contact"
          rows={[
            ["Email", person.email],
            ["Extra email", person.altEmail],
            ["Mobile", person.phone],
            ["City", person.city],
            ["State", person.state],
          ]}
        />
        <Facts
          title="Practice"
          rows={[
            ["Answers given", String(person.totalCompletedSessions)],
            ["Streak in days", String(person.currentStreak)],
            ["Last sign-in", formatDateTime(person.lastLogin)],
            ["Joined", formatDate(person.createdAt)],
          ]}
        />
        <Facts
          title="About"
          rows={[
            ["Date of birth", person.birthDate && formatDate(person.birthDate)],
            ["Age", person.age],
            ["What they do", labelOf(OCCUPATIONS, person.occupation)],
            ["Practicing for", labelOf(GOALS, person.goal)],
          ]}
        />
        <Facts
          title="How they rated themselves"
          rows={[
            ["Understanding English", outOfTen(person.selfUnderstanding)],
            ["Speaking English", outOfTen(person.selfSpeaking)],
            ["Confidence", outOfTen(person.selfConfidence)],
          ]}
        />
      </Item>
    </>
  );
}
