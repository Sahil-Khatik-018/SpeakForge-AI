import { useRef } from "react";

/**
 * Makes a chart interactive: invisible columns over the chart, and a label right at the chosen point.
 * Works with hover, tap, and Tab + arrow keys. Put it inside a `relative` box that covers the chart.
 *
 * points: [{ key, x, y, title, rows: [{ name, value, swatch }] }], with x and y in percent of the box.
 */
export default function PointLayer({ points, active, onActive }) {
  const layer = useRef(null);
  const shown = points[active];

  const handleKeyDown = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    layer.current.children[Math.min(points.length - 1, Math.max(0, (active ?? 0) + step))].focus();
  };

  return (
    <>
      <div ref={layer} className="absolute inset-0" onPointerLeave={() => onActive(null)} onKeyDown={handleKeyDown}>
        {points.map((point, i) => {
          const left = i === 0 ? 0 : (points[i - 1].x + point.x) / 2;
          const right = i === points.length - 1 ? 100 : (point.x + points[i + 1].x) / 2;
          return (
            <button
              key={point.key}
              type="button"
              tabIndex={i === (active ?? points.length - 1) ? 0 : -1}
              aria-label={`${point.title}: ${point.rows.map((row) => `${row.name} ${row.value}`).join(", ")}`}
              onPointerEnter={() => onActive(i)}
              onFocus={() => onActive(i)}
              onClick={() => onActive(i)}
              onBlur={() => onActive(null)}
              className="absolute inset-y-0 cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-ember"
              style={{ left: `${left}%`, width: `${right - left}%` }}
            />
          );
        })}
      </div>

      {shown && (
        // Shifted by the point's own position, so the label never leaves the chart and its tip stays on the point.
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-20 w-max max-w-60 rounded-xl bg-invert px-3 py-2 text-on-invert shadow-[0_12px_30px_-12px_rgba(22,19,15,0.6)]"
          style={{ left: `${shown.x}%`, top: `${shown.y}%`, transform: `translate(-${shown.x}%, calc(-100% - 12px))` }}
        >
          <p className="font-body text-[12px] opacity-70">{shown.title}</p>
          {shown.rows.map((row) => (
            <p key={row.name} className="mt-0.5 flex items-center gap-2 font-body text-[12px] whitespace-nowrap">
              {row.swatch && <span className={`h-[3px] w-3 rounded-full ${row.swatch}`} />}
              <span className="font-label text-[14px] font-semibold tabular-nums">{row.value}</span>
              <span className="opacity-70">{row.name}</span>
            </p>
          ))}
          <span className="absolute -bottom-1 h-2.5 w-2.5 -translate-x-1/2 rotate-45 bg-invert" style={{ left: `clamp(12px, ${shown.x}%, calc(100% - 12px))` }} />
        </div>
      )}
    </>
  );
}
