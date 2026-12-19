import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { Mail } from "lucide-react";
import { ResultList, Tabs, Tag } from "../../components/admin/parts";
import { btn } from "../../components/app/styles";
import { Card, Item, Note, PageHead } from "../../components/app/ui";
import { listMessages, setMessageStatus } from "../../services/admin.service";
import { formatDateTime } from "../../utils/formatDate";
import { readFormError } from "../../utils/formError";
import useLoad from "../../utils/useLoad";

const STATUSES = [
  { value: "new", label: "New", tone: "ember" },
  { value: "reviewed", label: "In progress", tone: "plain" },
  { value: "resolved", label: "Solved", tone: "good" },
];

export default function Inbox({ latestId }) {
  const [view, setView] = useState({ status: "new", page: 1 });
  const [actionError, setActionError] = useState("");
  const { data, error, reload } = useLoad(useCallback(() => listMessages(view), [view]));

  // A new message arrived while this page is open.
  useEffect(() => {
    if (latestId) reload();
  }, [latestId, reload]);

  const setStatus = async (id, status) => {
    setActionError("");
    try {
      await setMessageStatus(id, status);
      await reload();
    } catch (err) {
      setActionError(readFormError(err).message);
    }
  };

  return (
    <>
      <PageHead eyebrow="Inbox" title={<>Who needs <em className="text-ember">help?</em></>} sub="New messages appear here by themselves." />
      <Item>
        <Tabs label="Status" options={[...STATUSES, { value: "", label: "All" }]} value={view.status} onChange={(status) => setView({ status, page: 1 })} />
      </Item>
      {actionError && <Note>{actionError}</Note>}

      <ResultList data={data} error={error} empty="Nothing here." onPage={(page) => setView({ ...view, page })}>
        {(message) => {
          const current = STATUSES.find((s) => s.value === message.status);
          return (
            <Card as="article" key={message._id} className="p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-label text-[17px] font-medium text-fg break-words">{message.subject}</h2>
                  <p className="mt-1 font-body text-[13px] text-muted break-words">
                    {message.userId ? <Link to={`/admin/users/${message.userId}`} className="text-fg underline underline-offset-4">{message.name}</Link> : message.name}
                    {" · "}{message.email}{" · "}{formatDateTime(message.createdAt)}
                  </p>
                </div>
                <Tag tone={current.tone}>{current.label}</Tag>
              </div>
              <p className="font-body text-[15px] leading-relaxed text-fg whitespace-pre-wrap break-words">{message.message}</p>
              <div className="flex flex-wrap gap-2">
                <a href={`mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`} className={btn.ghost}>
                  <Mail size={15} /> Reply by email
                </a>
                {STATUSES.filter((s) => s.value !== message.status).map((s) => (
                  <button key={s.value} type="button" onClick={() => setStatus(message._id, s.value)} className={btn.quiet}>
                    Mark as {s.label.toLowerCase()}
                  </button>
                ))}
              </div>
            </Card>
          );
        }}
      </ResultList>
    </>
  );
}
