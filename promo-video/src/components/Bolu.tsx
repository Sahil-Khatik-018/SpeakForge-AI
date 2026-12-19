import React from "react";
import { useCurrentFrame } from "remotion";
import { C } from "../brand";

// Bolu, SpeakForge's spark mascot, redrawn frame-by-frame (same shapes as the app).
const BODY = "M60 6C67 27 98 46 98 86c0 26-17 44-38 44S22 112 22 86c0-20 12-30 20-42 2 10 6 16 12 18-4-18-2-38 6-56Z";
const BELLY = "M60 92c7 9 17 14 17 26 0 7-7 11-17 11s-17-4-17-11c0-12 10-17 17-26Z";

export type Mood = "idle" | "wave" | "listening" | "thinking" | "happy" | "plain";

export const Bolu: React.FC<{ size: number; mood?: Mood; style?: React.CSSProperties; glow?: number; blinkOffset?: number }> = ({
  size,
  mood = "idle",
  style,
  glow = 0,
  blinkOffset = 0,
}) => {
  const f = useCurrentFrame() + blinkOffset;
  // Blink every ~3.2 s for 10 frames.
  const cyc = f % 192;
  const blink = cyc > 180 ? 1 - Math.sin(((cyc - 180) / 12) * Math.PI) * 0.9 : 1;
  // Gentle breathing and flame flicker.
  const breathe = 1 + Math.sin(f / 24) * 0.012;
  const flick = Math.sin(f / 7) * 1.2;
  const wave = mood === "wave" ? Math.sin(f / 7) * 22 - 8 : 0;
  const wide = mood === "listening";

  return (
    <svg viewBox="10 -4 110 140" width={size} height={(size * 140) / 110} style={{ overflow: "visible", ...style }}>
      {glow > 0 && (
        <ellipse cx="60" cy="90" rx="70" ry="70" fill={C.ember} opacity={0.35 * glow} style={{ filter: `blur(${18}px)` }} />
      )}
      <g style={{ transformOrigin: "60px 130px", transformBox: "view-box", scale: `${1 + (breathe - 1) * 0.6} ${breathe}` }}>
        <path d={BODY} fill={C.ember} style={{ transformOrigin: "60px 130px", transformBox: "view-box", rotate: `${flick * 0.25}deg` }} />
        <path d={BELLY} fill={C.sun} />
        {mood === "happy" ? (
          <g stroke={C.ink} strokeWidth={3.4} strokeLinecap="round" fill="none">
            <path d="M43 85c3-5 9-5 12 0" />
            <path d="M65 85c3-5 9-5 12 0" />
          </g>
        ) : (
          <g style={{ transformOrigin: "60px 84px", transformBox: "view-box", scale: `1 ${blink}` }}>
            <ellipse cx="49" cy="84" rx={wide ? 8 : 7} ry={wide ? 10 : 8.5} fill={C.eye} />
            <ellipse cx="71" cy="84" rx={wide ? 8 : 7} ry={wide ? 10 : 8.5} fill={C.eye} />
            <g style={{ translate: mood === "thinking" ? `${Math.sin(f / 20) * 2}px -2px` : "0px 0px" }}>
              <circle cx="49.5" cy="85" r={wide ? 4.6 : 4.2} fill={C.ink} />
              <circle cx="71.5" cy="85" r={wide ? 4.6 : 4.2} fill={C.ink} />
              <circle cx="51" cy="83" r="1.3" fill={C.eye} />
              <circle cx="73" cy="83" r="1.3" fill={C.eye} />
            </g>
          </g>
        )}
        {mood === "listening" ? (
          <ellipse cx="60" cy="101" rx="4" ry={4.6 + Math.sin(f / 5) * 0.8} fill={C.ink} />
        ) : mood === "happy" ? (
          <path d="M49 96c2 10 20 10 22 0Z" fill={C.ink} stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />
        ) : mood === "plain" ? null : (
          <path d={mood === "wave" ? "M51 98c5 6 13 6 18 0" : mood === "thinking" ? "M55 101c3-1 7-1 10 1" : "M53 99c4 4 10 4 14 0"} stroke={C.ink} strokeWidth={3} strokeLinecap="round" fill="none" />
        )}
        {mood === "wave" && (
          <g style={{ transformOrigin: "90px 103px", transformBox: "view-box", rotate: `${wave}deg` }}>
            <path d="M89 103c8-3 14-10 17-24" stroke={C.ember} strokeWidth={8.5} strokeLinecap="round" fill="none" />
            <circle cx="106.5" cy="76" r="5.8" fill={C.ember} />
          </g>
        )}
        {mood === "listening" &&
          [0, 1, 2].map((k) => {
            const p = ((f + k * 20) % 60) / 60;
            return (
              <path key={k} d={`M${104 + p * 10} ${70 - p * 6}c${6 + p * 4} ${8} ${6 + p * 4} ${24} 0 ${32 + p * 6}`} stroke={C.ember} strokeWidth={3} strokeLinecap="round" fill="none" opacity={1 - p} />
            );
          })}
        {mood === "thinking" &&
          [0, 1, 2].map((k) => {
            const p = ((f + k * 14) % 42) / 42;
            return <circle key={k} cx={104 + k * 8} cy={40 - p * 18} r={3.2} fill={C.ember} opacity={Math.sin(p * Math.PI)} />;
          })}
      </g>
    </svg>
  );
};
