import React from "react";
import { useCurrentFrame } from "remotion";
import { C, sans } from "../brand";
import { sp } from "../lib/anim";

/** "Speak/Forge" with the ember slash. `start` is the frame the reveal begins. */
export const Wordmark: React.FC<{ size: number; color: string; start?: number; animate?: boolean }> = ({ size, color, start = 0, animate = true }) => {
  const f = useCurrentFrame();
  const a = animate ? sp(f, start, { damping: 200, stiffness: 90 }) : 1;
  const b = animate ? sp(f, start + 10, { damping: 16, stiffness: 140 }) : 1;
  const c = animate ? sp(f, start + 14, { damping: 200, stiffness: 90 }) : 1;

  const part = (text: string, p: number, dir: number) => (
    <span style={{ display: "inline-block", overflow: "hidden", paddingBottom: "0.2em", marginBottom: "-0.2em" }}>
      <span style={{ display: "inline-block", translate: `0px ${(1 - p) * 110 * dir}%`, opacity: Math.min(1, p * 1.5) }}>{text}</span>
    </span>
  );

  return (
    <div
      style={{
        fontFamily: sans,
        fontWeight: 600,
        fontSize: size,
        letterSpacing: "-0.045em",
        lineHeight: 1,
        color,
        display: "inline-flex",
        alignItems: "baseline",
        whiteSpace: "nowrap",
      }}
    >
      {part("Speak", a, 1)}
      <span
        style={{
          display: "inline-block",
          width: "0.15em",
          height: "0.74em",
          margin: "0 0.16em 0 0.12em",
          borderRadius: size * 0.02,
          background: C.ember,
          transform: `skewX(-22deg) translateY(${(1 - b) * -0.9}em) scaleY(${0.4 + b * 0.6})`,
          opacity: Math.min(1, b * 2),
        }}
      />
      {part("Forge", c, -1)}
    </div>
  );
};
