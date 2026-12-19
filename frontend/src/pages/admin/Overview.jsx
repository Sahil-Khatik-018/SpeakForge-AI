import { Link } from "react-router";
import DayChart from "../../components/admin/DayChart";
import { Stat } from "../../components/admin/parts";
import { Item, Note, PageHead, Skeleton } from "../../components/app/ui";
import { getOverview } from "../../services/admin.service";
import useLoad from "../../utils/useLoad";

const number = (value) => Math.round(value).toLocaleString("en-IN");

const readCount = (day) => day.count;
const sum = (days) => days.reduce((total, day) => total + day.count, 0);

export default function Overview({ alerts }) {
  const { data, error } = useLoad(getOverview);

  return (
    <>
      <PageHead eyebrow="Overview" title={<>How it's <em className="text-ember">going.</em></>} />

      {alerts.newMessages + alerts.pendingReviews > 0 && (
        <Item className="flex flex-wrap gap-x-6 gap-y-2 rounded-2xl border border-ember/40 bg-ember/5 px-5 py-4 font-body text-[15px] text-fg">
          {alerts.newMessages > 0 && <Link to="/admin/inbox" className="underline underline-offset-4">New help messages: {alerts.newMessages}</Link>}
          {alerts.pendingReviews > 0 && <Link to="/admin/reviews" className="underline underline-offset-4">Reviews to check: {alerts.pendingReviews}</Link>}
        </Item>
      )}

      {!data ? (
        <Item>{error ? <Note>{error}</Note> : <Skeleton className="h-64 !rounded-[24px]" />}</Item>
      ) : (
        <>
          <Item className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Stat label="Free users" value={number(data.users - data.proUsers)} note={`${number(data.users)} accounts in all`} />
            <Stat label="Pro users" value={number(data.proUsers)} note="Set by an admin for now" />
            <Stat label="Practiced this week" value={number(data.activeThisWeek)} note="People, last 7 days" />
            <Stat
              label="Found feedback useful"
              value={data.feedback.total ? `${number((data.feedback.useful / data.feedback.total) * 100)}%` : "No data"}
              note={data.feedback.total ? `${number(data.feedback.total)} answers rated` : "Nobody has rated yet"}
            />
          </Item>

          <Item className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            <DayChart title="New users" total={number(sum(data.signups))} data={data.signups} series={[{ name: "new users", color: "bg-ember", read: readCount }]} />
            <DayChart title="Practice answers" total={number(sum(data.practices))} data={data.practices} series={[{ name: "answers", color: "bg-ember", read: readCount }]} />
          </Item>
        </>
      )}
    </>
  );
}
