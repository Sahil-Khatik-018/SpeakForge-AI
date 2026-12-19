import React from "react";
import { useCurrentFrame } from "remotion";
import { sp } from "../lib/anim";

/** Kinetic word reveal: each word rises out of a mask and un-blurs, staggered. */
export const Words: React.FC<{
  text: string;
  start: number;
  gap?: number;
  style?: React.CSSProperties;
  wordStyle?: (i: number) => React.CSSProperties;
  out?: number; // frame at which words leave (optional)
}> = ({ text, start, gap = 6, style, wordStyle, out }) => {
  const f = useCurrentFrame();
  const words = text.split(" ");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", columnGap: "0.24em", ...style }}>
      {words.map((w, i) => {
        const p = sp(f, start + i * gap, { damping: 200, stiffness: 110 });
        const q = out === undefined ? 0 : sp(f, out + i * 2, { damping: 200, stiffness: 140 });
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", padding: "0.06em 0 0.16em", margin: "-0.06em 0 -0.16em" }}>
            <span
              style={{
                display: "inline-block",
                translate: `0px ${(1 - p) * 70 - q * 70}%`,
                opacity: p * (1 - q),
                filter: `blur(${(1 - p) * 10 + q * 8}px)`,
                ...(wordStyle ? wordStyle(i) : {}),
              }}
            >
              {w}
            </span>
          </span>
        );
      })}
    </div>
  );
};
