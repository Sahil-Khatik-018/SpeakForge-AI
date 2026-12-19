import { Fragment, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { btn } from "../app/styles";
import { Card, Item, Note, Skeleton } from "../app/ui";

/** Row of filter buttons; `value` is the selected option. */
export function Tabs({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={value === option.value ? `${btn.primary} !h-10` : btn.ghost}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

const TONES = {
  plain: "bg-card-2 text-muted",
  ember: "bg-ember-soft text-ember-deep dark:bg-ember/15 dark:text-[#f0835e]",
  good: "bg-sage-soft text-sage dark:bg-[#7fc4a8]/15 dark:text-[#7fc4a8]",
  bad: "bg-error/10 text-error dark:text-[#ff8a75]",
};

export function Tag({ tone = "plain", children }) {
  return <span className={`inline-flex items-center h-6 px-2.5 rounded-full font-label text-[12px] ${TONES[tone]}`}>{children}</span>;
}

/** Headline number on a card. */
export function Stat({ label, value, note }) {
  return (
    <Card className="p-5">
      <p className="font-body text-[13px] text-muted">{label}</p>
      <p className="mt-1.5 font-label text-[30px] font-semibold leading-none text-fg">{value}</p>
      <p className="mt-2 font-body text-[13px] text-muted">{note}</p>
    </Card>
  );
}

/** First, last and the pages around the current one: 1 … 4 5 6 … 12. */
const pagesToShow = (page, pages) =>
  Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);

function Pager({ page, pages, pageSize, total, onPage }) {
  const shown = pagesToShow(page, pages);
  return (
    <nav aria-label="Pages" className="mt-2 flex flex-wrap items-center justify-between gap-3 font-body text-[14px] text-muted tabular-nums">
      <p>
        {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total.toLocaleString("en-IN")}
      </p>
      {pages > 1 && (
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)} className={btn.quiet}>
            <ChevronLeft size={16} />
          </button>
          {shown.map((n, i) => (
            <Fragment key={n}>
              {i > 0 && n - shown[i - 1] > 1 && <span aria-hidden="true">…</span>}
              <button
                type="button"
                aria-label={`Page ${n}`}
                aria-current={n === page ? "page" : undefined}
                onClick={() => onPage(n)}
                className={`${btn.quiet} min-w-9 ${n === page ? "!bg-invert !text-on-invert" : ""}`}
              >
                {n}
              </button>
            </Fragment>
          ))}
          <button type="button" aria-label="Next page" disabled={page >= pages} onClick={() => onPage(page + 1)} className={btn.quiet}>
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </nav>
  );
}

/** A page of results: loading, error, empty and page buttons are handled here. */
export function ResultList({ data, error, empty, onPage, children }) {
  const top = useRef(null);
  if (!data) return <Item>{error ? <Note>{error}</Note> : <Skeleton className="h-64 !rounded-[24px]" />}</Item>;

  const goTo = (page) => {
    onPage(page);
    top.current.scrollIntoView({ block: "start" });
  };

  return (
    <Item>
      <div ref={top} className="scroll-mt-24 flex flex-col gap-3">
        {error && <Note>{error}</Note>}
        {data.items.length === 0 ? (
          <Card className="p-10 text-center font-body text-[15px] text-muted">{empty}</Card>
        ) : (
          <>
            {data.items.map(children)}
            <Pager page={data.page} pages={data.pages} pageSize={data.pageSize} total={data.total} onPage={goTo} />
          </>
        )}
      </div>
    </Item>
  );
}
