import BarChart from "../charts/BarChart";
import { Card } from "../app/ui";
import { formatDay } from "../../utils/formatDate";

/**
 * A daily chart with its total, colour key and table.
 * series: [{ name, color, read }] are the stacked parts; `extra` ([{ name, read }]) only shows in the label and table.
 */
export default function DayChart({ title, total, data, series, extra = [], format = (value) => Math.round(value).toLocaleString("en-IN") }) {
  const columns = [...series, ...extra];
  const bars = data.map((day) => ({
    key: day.date,
    label: formatDay(day.date),
    title: formatDay(day.date),
    values: series.map((part) => part.read(day)),
    rows: columns.map((column) => ({ name: column.name, value: format(column.read(day)), swatch: series.length > 1 && column.color })),
  }));

  return (
    <Card as="section" className="p-6 flex flex-col gap-5 min-w-0">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-label text-[15px] font-medium text-fg">{title}</h2>
          <p className="font-body text-[13px] text-muted">Last {data.length} days</p>
        </div>
        <p className="font-label text-[20px] font-semibold text-fg">{total}</p>
      </div>

      {series.length > 1 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 font-body text-[13px] text-muted">
          {series.map((part) => (
            <li key={part.name} className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-[3px] ${part.color}`} /> {part.name}
            </li>
          ))}
        </ul>
      )}

      <BarChart bars={bars} colors={series.map((part) => part.color)} />

      <details className="font-body text-[13px] text-muted">
        <summary className="cursor-pointer">Show as table</summary>
        <table className="mt-3 w-full text-right tabular-nums">
          <thead>
            <tr>
              <th scope="col" className="pb-1.5 text-left font-normal">Day</th>
              {columns.map((column) => (
                <th key={column.name} scope="col" className="pb-1.5 font-normal">{column.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bars.map((bar) => (
              <tr key={bar.key} className="border-t border-line">
                <th scope="row" className="py-1.5 text-left font-normal">{bar.title}</th>
                {bar.rows.map((row) => (
                  <td key={row.name} className="py-1.5 text-fg">{row.value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </Card>
  );
}
