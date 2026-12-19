import { useState } from "react";
import { motion } from "motion/react";
import { EASE } from "../landing/ease";
import PointLayer from "./PointLayer";

const HEIGHT = 185;
const PAD = { top: 14, right: 16, bottom: 28, left: 36 };
const BOTTOM = HEIGHT - PAD.bottom;

const smoothPath = (dots) =>
  dots.reduce((path, dot, i) => {
    if (i === 0) return `M ${dot.x} ${dot.y}`;
    const before = dots[i - 1];
    const middle = (before.x + dot.x) / 2;
    return `${path} C ${middle} ${before.y}, ${middle} ${dot.y}, ${dot.x} ${dot.y}`;
  }, "");

/**
 * One line through time. points: [{ key, label, title, value, rows }]; the first and last tick are the scale.
 * The drawing is stretched to its card, so give narrow cards a smaller `width` to keep the text readable.
 */
export default function LineChart({ label, toneClass, points, ticks, width = 420 }) {
  const [active, setActive] = useState(null);
  const min = ticks[0];
  const max = ticks[ticks.length - 1];
  const yOf = (value) => BOTTOM - ((Math.min(max, Math.max(min, value)) - min) / (max - min)) * (BOTTOM - PAD.top);
  const plotWidth = width - PAD.left - PAD.right;
  const dots = points.map((point, i) => ({
    ...point,
    x: PAD.left + plotWidth * (points.length === 1 ? 0.5 : i / (points.length - 1)),
    y: yOf(point.value),
  }));
  const line = smoothPath(dots);
  const labelEvery = Math.ceil(dots.length / Math.floor(width / 80));
  const chosen = dots[active];

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${HEIGHT}`} role="img" aria-label={label} className={`block w-full h-auto overflow-visible ${toneClass}`}>
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} y1={yOf(tick)} x2={width - PAD.right} y2={yOf(tick)} className="stroke-line" />
            <text x={PAD.left - 8} y={yOf(tick) + 4} textAnchor="end" className="fill-muted font-mono text-[10px]">{tick}</text>
          </g>
        ))}
        {dots.map((dot, i) =>
          (dots.length - 1 - i) % labelEvery === 0 ? (
            <text key={dot.key} x={dot.x} y={HEIGHT - 6} textAnchor="middle" className="fill-muted font-mono text-[10px]">{dot.label}</text>
          ) : null
        )}
        {chosen && <line x1={chosen.x} y1={PAD.top} x2={chosen.x} y2={BOTTOM} className="stroke-muted" strokeDasharray="3 4" />}
        {dots.length > 1 && (
          <>
            <motion.path
              d={`${line} L ${dots[dots.length - 1].x} ${BOTTOM} L ${dots[0].x} ${BOTTOM} Z`}
              fill="currentColor"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.06 }}
              transition={{ duration: 0.8, delay: 1.1 }}
            />
            <motion.path
              d={line}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.3, ease: EASE }}
            />
          </>
        )}
        {dots.map((dot, i) => (
          <motion.circle
            key={dot.key}
            cx={dot.x}
            cy={dot.y}
            fill="currentColor"
            className="stroke-card"
            strokeWidth="2"
            initial={{ r: 0 }}
            animate={{ r: i === active ? 7 : 4 }}
            transition={{ duration: 0.2, delay: active === null ? 0.3 : 0 }}
          />
        ))}
      </svg>
      <PointLayer points={dots.map((dot) => ({ ...dot, x: (dot.x / width) * 100, y: (dot.y / HEIGHT) * 100 }))} active={active} onActive={setActive} />
    </div>
  );
}
