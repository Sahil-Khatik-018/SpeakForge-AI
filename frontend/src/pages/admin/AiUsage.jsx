import { useCallback, useState } from "react";
import { Link } from "react-router";
import { TriangleAlert } from "lucide-react";
import DayChart from "../../components/admin/DayChart";
import { ResultList, Stat, Tabs, Tag } from "../../components/admin/parts";
import Avatar from "../../components/brand/Avatar";
import { Card, Item, Note, PageHead, Skeleton } from "../../components/app/ui";
import { getAiUsage, listAiCalls } from "../../services/admin.service";
import { formatDateTime } from "../../utils/formatDate";
import useLoad from "../../utils/useLoad";

const RANGES = [7, 14, 30].map((days) => ({ value: days, label: `${days} days` }));
const CALL_VIEWS = [
  { value: false, label: "All calls" },
  { value: true, label: "Failed" },
];
const NEARLY_FULL = 0.8;

const number = (value) => Math.round(value).toLocaleString("en-IN");
const minutes = (seconds) => `${(seconds / 60).toLocaleString("en-IN", { maximumFractionDigits: 1 })} min`;
const total = (days, field) => days.reduce((sum, day) => sum + day[field], 0);

/** How much of a daily limit is left, by our own count. */
function LimitMeter({ label, used, limit, setting }) {
  const share = limit ? Math.min(1, used / limit) : 0;
  const isLow = share >= NEARLY_FULL;
  return (
    <Card className="p-5">
      <p className="font-body text-[13px] text-muted">{label}</p>
      <p className="mt-1.5 font-label text-[30px] font-semibold leading-none text-fg">
        {limit ? number(Math.max(0, limit - used)) : number(used)}
        <span className="ml-1.5 font-body text-[14px] font-normal text-muted">{limit ? "left" : "used"}</span>
      </p>
      {limit ? (
        <>
          <div role="meter" aria-label={`${label} used`} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={Math.min(used, limit)} className="mt-4 h-2.5 rounded-full bg-card-2 overflow-hidden">
            <div className={`h-full rounded-full ${isLow ? "bg-error dark:bg-[#ff8a75]" : "bg-ember"}`} style={{ width: `${share * 100}%` }} />
          </div>
          <p className="mt-2 font-body text-[13px] text-muted">{number(used)} of {number(limit)} used</p>
          {isLow && (
            <p className="mt-1.5 flex items-center gap-1.5 font-body text-[13px] font-medium text-error dark:text-[#ff8a75]">
              <TriangleAlert size={14} /> Almost finished
            </p>
          )}
        </>
      ) : (
        <p className="mt-4 font-body text-[13px] text-muted">
          To see what&apos;s left, set <code className="font-mono text-[11.5px] text-fg break-all">{setting}</code> in the backend .env.
        </p>
      )}
    </Card>
  );
}

function ModelTable({ models }) {
  return (
    <Card as="section" className="p-6 min-w-0">
      <h2 className="font-label text-[15px] font-medium text-fg">By model</h2>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] text-right font-body text-[14px] whitespace-nowrap tabular-nums [&_td]:pl-4">
          <thead className="text-muted">
            <tr>
              {["Model", "Calls", "Failed", "Tokens in", "Tokens out", "Audio", "Average time"].map((head) => (
                <th key={head} scope="col" className="pb-2 pl-4 font-normal first:pl-0 first:text-left">{head}</th>
              ))}
            </tr>
          </thead>
          <tbody className="text-fg">
            {models.map((row) => (
              <tr key={`${row.provider} ${row.model}`} className="border-t border-line">
                <th scope="row" className="py-2.5 text-left font-medium">
                  {row.model}
                  <span className="block font-normal text-[13px] text-muted capitalize">{row.provider}</span>
                </th>
                <td>{number(row.calls)}</td>
                <td>{number(row.failed)}</td>
                <td>{number(row.inputTokens)}</td>
                <td>{number(row.outputTokens)}</td>
                <td>{minutes(row.audioSeconds)}</td>
                <td>{(row.latencyMs / 1000).toFixed(1)} s</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function TopUsers({ people }) {
  return (
    <Card as="section" className="p-6 min-w-0">
      <h2 className="font-label text-[15px] font-medium text-fg">Who used the most</h2>
      <ol className="mt-3 font-body text-[14px]">
        {people.map(({ user, ...use }) => (
          <li key={user._id} className="border-t border-line">
            <Link to={`/admin/users/${user._id}`} className="flex items-center gap-3 py-2.5 hover:opacity-75">
              <Avatar user={user} size={32} />
              <span className="flex-1 min-w-0 truncate text-fg">{user.name}</span>
              <span className="text-right text-[13px] text-muted tabular-nums">
                <span className="block text-fg">{number(use.tokens)} tokens</span>
                {number(use.calls)} calls · {minutes(use.audioSeconds)}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function RecentCalls() {
  const [view, setView] = useState({ failed: false, page: 1 });
  const { data, error } = useLoad(useCallback(() => listAiCalls(view), [view]));

  return (
    <>
      <Item className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-[30px] leading-none text-fg">Every call</h2>
        <Tabs label="Calls" options={CALL_VIEWS} value={view.failed} onChange={(failed) => setView({ failed, page: 1 })} />
      </Item>
      <ResultList data={data} error={error} empty={view.failed ? "No failed calls." : "No AI calls yet."} onPage={(page) => setView({ ...view, page })}>
        {(call) => (
          <div key={call._id} className="flex flex-wrap items-center gap-x-6 gap-y-1 rounded-2xl border border-line bg-card px-5 py-3.5 font-body text-[13px] text-muted">
            <p className="flex-1 min-w-52">
              <span className="block font-medium text-[15px] text-fg">{call.stage === "stt" ? "Voice to text" : call.stage === "translation" ? "Translation" : "Feedback"}</span>
              {call.model} · {call.userId ? <Link to={`/admin/users/${call.userId._id}`} className="underline underline-offset-4">{call.userId.name}</Link> : "Deleted user"}
            </p>
            <p className="tabular-nums">
              {call.stage === "stt" ? minutes(call.audioSeconds) : `${number(call.totalTokens)} tokens`} · {(call.latencyMs / 1000).toFixed(1)} s
            </p>
            <Tag tone={call.status === "error" ? "bad" : "good"}>{call.status === "error" ? "Failed" : "Worked"}</Tag>
            <time dateTime={call.createdAt}>{formatDateTime(call.createdAt)}</time>
          </div>
        )}
      </ResultList>
    </>
  );
}

export default function AiUsage() {
  const [days, setDays] = useState(RANGES[0].value);
  const { data, error } = useLoad(useCallback(() => getAiUsage(days), [days]));

  if (!data) {
    return (
      <>
        <PageHead eyebrow="AI usage" title={<>How much <em className="text-ember">AI</em> we use.</>} />
        <Item>{error ? <Note>{error}</Note> : <Skeleton className="h-64 !rounded-[24px]" />}</Item>
      </>
    );
  }

  const { daily } = data;
  const calls = total(daily, "calls");
  const failed = total(daily, "failed");
  const tokensIn = total(daily, "inputTokens");
  const tokensOut = total(daily, "outputTokens");

  return (
    <>
      <PageHead
        eyebrow="AI usage"
        title={<>How much <em className="text-ember">AI</em> we use.</>}
        sub="Gemini writes the feedback and Groq turns voice into text. Every call is counted here."
      />
      {error && <Note>{error}</Note>}

      <Item as="section" className="flex flex-col gap-4">
        <div>
          <h2 className="font-serif text-[30px] leading-none text-fg">Left for today</h2>
          <p className="mt-2 font-body text-[14px] text-muted">Last 24 hours, by our own count. Google and Groq have the final number.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.limits.map(({ key, ...limit }) => (
            <LimitMeter key={key} {...limit} />
          ))}
        </div>
      </Item>

      <Item className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-[30px] leading-none text-fg">Over time</h2>
        <Tabs label="Period" options={RANGES} value={days} onChange={setDays} />
      </Item>

      <Item className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Tokens used" value={number(tokensIn + tokensOut)} note={`${number(tokensIn)} in, ${number(tokensOut)} out`} />
        <Stat label="Voice heard" value={minutes(total(daily, "audioSeconds"))} note="Turned into text by Groq" />
        <Stat label="AI calls" value={number(calls)} note={`Last ${days} days`} />
        <Stat label="Failed calls" value={number(failed)} note={calls ? `${((failed / calls) * 100).toFixed(1)}% of all calls` : "No calls yet"} />
      </Item>

      <Item>
        <DayChart
          title="Tokens each day"
          total={number(tokensIn + tokensOut)}
          data={daily}
          series={[
            { name: "In (question and transcript)", color: "bg-ember", read: (day) => day.inputTokens },
            { name: "Out (feedback)", color: "bg-info dark:bg-[#7b8af0]", read: (day) => day.outputTokens },
          ]}
        />
      </Item>

      <Item className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <DayChart
          title="Voice minutes each day"
          total={minutes(total(daily, "audioSeconds"))}
          data={daily}
          format={(value) => value.toLocaleString("en-IN", { maximumFractionDigits: 1 })}
          series={[{ name: "minutes", color: "bg-ember", read: (day) => day.audioSeconds / 60 }]}
        />
        <DayChart
          title="Calls each day"
          total={number(calls)}
          data={daily}
          series={[{ name: "calls", color: "bg-ember", read: (day) => day.calls }]}
          extra={[{ name: "failed", read: (day) => day.failed }]}
        />
      </Item>

      {calls > 0 && (
        <Item className="flex flex-col gap-4">
          <ModelTable models={data.models} />
          {data.people.length > 0 && <TopUsers people={data.people} />}
        </Item>
      )}

      <RecentCalls />
    </>
  );
}
