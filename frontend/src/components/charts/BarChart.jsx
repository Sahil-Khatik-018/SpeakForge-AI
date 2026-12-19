import { useState } from "react";
import { motion } from "motion/react";
import { EASE } from "../landing/ease";
import PointLayer from "./PointLayer";

/** Smallest round, even axis top that fits the data, so the middle line is a whole number too. */
const axisTop = (max) => {
  const step = 10 ** Math.floor(Math.log10(Math.max(1, max)));
  return [2, 3, 4, 5, 6, 8, 10].map((n) => n * step).find((top) => top >= max && top % 2 === 0);
};

const sum = (values) => values.reduce((total, value) => total + value, 0);

/** One column per day. bars: [{ key, label, title, values, rows }]; `colors` has one class per stacked value. */
export default function BarChart({ bars, colors = ["bg-ember"], unit = "" }) {
  const [active, setActive] = useState(null);
  const top = axisTop(Math.max(...bars.map((bar) => sum(bar.values))));
  const labelEvery = Math.ceil(bars.length / 6);
  const points = bars.map((bar, i) => ({ ...bar, x: ((i + 0.5) / bars.length) * 100, y: 100 - (sum(bar.values) / top) * 100 }));

  return (
    <div className="flex gap-3">
      <div className="h-40 flex flex-col justify-between text-right font-mono text-[11px] leading-none text-muted tabular-nums" aria-hidden="true">
        {[top, top / 2, 0].map((tick) => (
          <span key={tick}>{tick.toLocaleString("en-IN", { notation: "compact" })}{unit}</span>
        ))}
      </div>
      <div className="flex-1 min-w-0">
        <div className="h-40 py-[5px]">
          <div className="relative h-full">
            <div className="absolute inset-0 flex flex-col justify-between" aria-hidden="true">
              <span className="h-px bg-line" />
              <span className="h-px bg-line" />
              <span className="h-px bg-line" />
            </div>
            <div className="relative h-full flex" aria-hidden="true">
              {bars.map((bar, i) => (
                <div key={bar.key} className={`flex-1 h-full px-px flex justify-center transition-opacity ${active !== null && active !== i ? "opacity-40" : ""}`}>
                  <motion.div
                    className="h-full w-full max-w-6 flex flex-col-reverse gap-0.5 origin-bottom"
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.8, ease: EASE, delay: i * 0.02 }}
                  >
                    {bar.values.map((value, part) =>
                      value > 0 ? <span key={colors[part]} className={`min-h-[2px] last:rounded-t-[4px] ${colors[part]}`} style={{ height: `${(value / top) * 100}%` }} /> : null
                    )}
                  </motion.div>
                </div>
              ))}
            </div>
            <PointLayer points={points} active={active} onActive={setActive} />
          </div>
        </div>
        <div className="mt-1 flex font-mono text-[11px] text-muted" aria-hidden="true">
          {bars.map((bar, i) => (
            <span key={bar.key} className="flex-1 w-0 flex justify-center whitespace-nowrap">
              {(bars.length - 1 - i) % labelEvery === 0 && bar.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
