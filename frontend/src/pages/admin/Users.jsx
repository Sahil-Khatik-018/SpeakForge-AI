import { useCallback, useState } from "react";
import { Link } from "react-router";
import { ChevronRight, Search } from "lucide-react";
import { ResultList, Tabs, Tag } from "../../components/admin/parts";
import { btn, field } from "../../components/app/styles";
import { Item, PageHead } from "../../components/app/ui";
import Avatar from "../../components/brand/Avatar";
import { searchUsers } from "../../services/admin.service";
import { formatDate } from "../../utils/formatDate";
import useLoad from "../../utils/useLoad";

const PLANS = [
  { value: "", label: "Everyone" },
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
];

export default function Users() {
  const [text, setText] = useState("");
  const [view, setView] = useState({ search: "", plan: "", page: 1 });
  const { data, error } = useLoad(useCallback(() => searchUsers(view), [view]));

  return (
    <>
      <PageHead
        eyebrow={data ? `Users: ${data.total.toLocaleString("en-IN")}` : "Users"}
        title={<>Your <em className="text-ember">people.</em></>}
        sub="Emails are partly hidden here. Opening a person shows everything, and is logged."
      />

      <Item className="flex flex-wrap items-center justify-between gap-3">
        <Tabs label="Plan" options={PLANS} value={view.plan} onChange={(plan) => setView({ ...view, plan, page: 1 })} />
        <form
          role="search"
          className="flex gap-2 w-full sm:w-80"
          onSubmit={(e) => {
            e.preventDefault();
            setView({ ...view, search: text, page: 1 });
          }}
        >
          <input type="search" aria-label="Search by name, username or email" placeholder="Name, username or email" maxLength={100} value={text} onChange={(e) => setText(e.target.value)} className={field} />
          <button type="submit" aria-label="Search" className={btn.primary}>
            <Search size={16} />
          </button>
        </form>
      </Item>

      <ResultList data={data} error={error} empty="Nobody matches." onPage={(page) => setView({ ...view, page })}>
        {(person) => (
          <Link
            key={person._id}
            to={`/admin/users/${person._id}`}
            className="flex items-center gap-4 rounded-[20px] border border-line bg-card px-4 py-3.5 hover:border-fg/40 transition-colors"
          >
            <Avatar user={person} size={42} />
            <span className="flex-1 min-w-0 font-body text-[13px] text-muted">
              <span className="block font-label text-[15px] font-medium text-fg truncate">{person.name}</span>
              <span className="block truncate">{person.username ? `@${person.username} · ` : ""}{person.email}</span>
            </span>
            <span className="hidden md:block w-28 font-body text-[13px] text-muted">
              <span className="block text-fg">Answers: {person.totalCompletedSessions}</span>
              Streak: {person.currentStreak}
            </span>
            <span className="hidden md:block w-28 font-body text-[13px] text-muted">
              <span className="block">Joined</span>
              {formatDate(person.createdAt)}
            </span>
            <span className="flex flex-col items-end gap-1.5 sm:w-20">
              <Tag tone={person.plan === "pro" ? "ember" : "plain"}>{person.plan === "pro" ? "Pro" : "Free"}</Tag>
              {!person.isActive && <Tag tone="bad">Disabled</Tag>}
            </span>
            <ChevronRight size={18} className="text-muted shrink-0" />
          </Link>
        )}
      </ResultList>
    </>
  );
}
