import React from "react";
import { useCurrentFrame } from "remotion";
import { C, sans } from "../brand";
import { noise, rand } from "../lib/anim";

/** macOS-style browser window around the app UI. */
export const BrowserFrame: React.FC<{
  width: number;
  height: number;
  title: string;
  dark?: boolean;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ width, height, title, dark = false, children, style }) => {
  const bar = dark ? "#201C17" : "#ECE6DB";
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 22,
        overflow: "hidden",
        background: dark ? C.dBg : C.paper,
        boxShadow: dark
          ? "0 0 0 1px rgba(255,255,255,0.08), 0 50px 120px -20px rgba(0,0,0,0.7), 0 20px 40px -20px rgba(0,0,0,0.6)"
          : "0 0 0 1px rgba(22,19,15,0.08), 0 60px 120px -30px rgba(22,19,15,0.35), 0 24px 48px -24px rgba(22,19,15,0.25)",
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      <div style={{ height: 56, background: bar, display: "flex", alignItems: "center", padding: "0 22px", gap: 10, flexShrink: 0, borderBottom: `1px solid ${dark ? C.dLine : C.line}` }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
        ))}
        <div
          style={{
            margin: "0 auto",
            width: 460,
            height: 34,
            borderRadius: 10,
            background: dark ? "#2A251F" : "#F8F4EC",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            fontFamily: sans,
            fontSize: 17,
            color: dark ? C.dMuted : C.muted,
          }}
        >
          <svg width="13" height="15" viewBox="0 0 13 15" fill="none">
            <rect x="1" y="6.5" width="11" height="8" rx="2" fill="currentColor" />
            <path d="M3.5 6.5V4.5a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          {title}
        </div>
        <div style={{ width: 62 }} />
      </div>
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>{children}</div>
    </div>
  );
};

/** macOS arrow cursor. `press` 0..1 squeezes it during a click. */
export const Cursor: React.FC<{ x: number; y: number; press?: number; opacity?: number }> = ({ x, y, press = 0, opacity = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity, scale: `${1 - press * 0.14}`, transformOrigin: "4px 4px", filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.28))", zIndex: 50 }}>
    <svg width="44" height="54" viewBox="0 0 22 27">
      <path d="M2 1.5v20.2l5.3-5 3.4 8 3.1-1.3-3.3-7.9h7.3z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  </div>
);

/** Expanding ring where the cursor clicks. */
export const ClickRipple: React.FC<{ x: number; y: number; at: number; color?: string }> = ({ x, y, at, color = C.ember }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 30) return null;
  const p = f / 30;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 40,
        top: y - 40,
        width: 80,
        height: 80,
        borderRadius: 40,
        border: `3px solid ${color}`,
        scale: `${0.3 + p * 1.2}`,
        opacity: 1 - p,
        zIndex: 49,
      }}
    />
  );
};

/** Ambient background: soft drifting colour glows plus fine grain. */
export const Ambient: React.FC<{ dark?: boolean; glow?: string; intensity?: number }> = ({ dark = false, glow = C.ember, intensity = 1 }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  const blobs = [0, 1, 2].map((k) => ({
    x: 20 + 60 * noise(t * 0.18, k + 1),
    y: 15 + 70 * noise(t * 0.15, k + 7),
    s: 900 + 300 * rand(k),
    c: k === 1 ? (dark ? C.sun : C.sun) : glow,
  }));
  return (
    <div style={{ position: "absolute", inset: 0, background: dark ? C.dBg : C.paper, overflow: "hidden" }}>
      {blobs.map((b, k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            left: `${b.x}%`,
            top: `${b.y}%`,
            width: b.s,
            height: b.s,
            marginLeft: -b.s / 2,
            marginTop: -b.s / 2,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${b.c} 0%, transparent 65%)`,
            opacity: (dark ? 0.16 : 0.13) * intensity * (k === 1 ? 0.6 : 1),
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: dark
            ? "radial-gradient(ellipse at 50% 120%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.45) 100%)"
            : "radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.35) 0%, rgba(0,0,0,0) 70%)",
        }}
      />
    </div>
  );
};
