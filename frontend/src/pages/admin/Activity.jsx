import { useCallback, useState } from "react";
import { Link } from "react-router";
import { ResultList } from "../../components/admin/parts";
import { PageHead } from "../../components/app/ui";
import { listLogs } from "../../services/admin.service";
import { formatDateTime } from "../../utils/formatDate";
import useLoad from "../../utils/useLoad";

export default function Activity() {
  const [page, setPage] = useState(1);
  const { data, error } = useLoad(useCallback(() => listLogs({ page }), [page]));

  return (
    <>
      <PageHead eyebrow="Activity" title={<>Who did <em className="text-ember">what.</em></>} sub="Every admin sign-in, every opened user and every change. It can't be edited here." />
      <ResultList data={data} error={error} empty="No activity yet." onPage={setPage}>
        {(log) => (
          <div key={log._id} className="flex flex-wrap justify-between gap-x-6 gap-y-1 rounded-2xl border border-line bg-card px-5 py-3.5 font-body text-[13px] text-muted">
            <p className="min-w-0">
              <span className="font-medium text-[15px] text-fg">{log.action}</span>
              {log.targetUser && (
                <>
                  {" · "}
                  <Link to={`/admin/users/${log.targetUser._id}`} className="underline underline-offset-4">
                    {log.targetUser.username ? `@${log.targetUser.username}` : "View user"}
                  </Link>
                </>
              )}
              <span className="block break-all">{log.adminEmail} · {log.ip}</span>
            </p>
            <time dateTime={log.createdAt}>{formatDateTime(log.createdAt)}</time>
          </div>
        )}
      </ResultList>
    </>
  );
}
