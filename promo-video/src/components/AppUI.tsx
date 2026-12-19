import React from "react";
import { Home, Mic, LineChart, LifeBuoy, Play, RotateCcw, ArrowRight, Sparkles } from "lucide-react";
import { useCurrentFrame } from "remotion";
import { C, sans, serif, MASCOT_NAME } from "../brand";
import { Bolu, Mood } from "./Bolu";
import { noise, sp } from "../lib/anim";

// Pieces recreated from the SpeakForge app (AppShell, Practice, Result) with the same tokens.

export const SIDEBAR_W = 270;

export const Sidebar: React.FC<{ active: string }> = ({ active }) => {
  const items = [
    { k: "Home", I: Home },
    { k: "Practice", I: Mic },
    { k: "Progress", I: LineChart },
    { k: "Help", I: LifeBuoy },
  ];
  return (
    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: SIDEBAR_W, borderRight: `1px solid ${C.line}`, background: C.paper, padding: "30px 22px", display: "flex", flexDirection: "column", fontFamily: sans }}>
      <div style={{ fontWeight: 600, fontSize: 30, letterSpacing: "-0.045em", color: C.ink, display: "flex", alignItems: "baseline", padding: "0 10px 26px" }}>
        Speak
        <span style={{ display: "inline-block", width: "0.15em", height: "0.74em", margin: "0 0.14em 0 0.1em", background: C.ember, transform: "skewX(-22deg)", borderRadius: 2 }} />
        Forge
      </div>
      {items.map(({ k, I }) => (
        <div
          key={k}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "13px 16px",
            borderRadius: 14,
            fontSize: 21,
            fontWeight: 500,
            color: k === active ? C.paper : C.muted,
            background: k === active ? C.ink : "transparent",
            marginBottom: 6,
          }}
        >
          <I size={22} strokeWidth={2} />
          {k}
        </div>
      ))}
      <div style={{ marginTop: "auto", background: C.surface, border: `1px solid ${C.line}`, borderRadius: 18, padding: 16, display: "flex", gap: 12, alignItems: "center" }}>
        <Bolu size={44} mood="idle" />
        <div style={{ fontSize: 16, lineHeight: 1.3, color: C.muted }}>
          <b style={{ color: C.ink }}>{MASCOT_NAME}</b>
          <br />
          One question today. Ready?
        </div>
      </div>
    </div>
  );
};

export const Chip: React.FC<{ children: React.ReactNode; tone?: "ember" | "sage" | "plain" | "dark"; style?: React.CSSProperties }> = ({ children, tone = "plain", style }) => {
  const tones = {
    ember: { background: C.emberSoft, color: C.emberDeep },
    sage: { background: C.sageSoft, color: C.sage },
    plain: { background: C.paperDeep, color: C.muted },
    dark: { background: C.dCard2, color: C.dMuted },
  };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "7px 14px", borderRadius: 999, fontFamily: sans, fontWeight: 500, fontSize: 17, ...tones[tone], ...style }}>
      {children}
    </span>
  );
};

/** The recording studio card (ink), with the live waveform and mic button. */
export const Studio: React.FC<{
  state: "ready" | "recording" | "review" | "coaching";
  seconds: number;
  pressMic?: number;
}> = ({ state, seconds, pressMic = 0 }) => {
  const f = useCurrentFrame();
  const live = state === "recording";
  const bars = 46;
  const status =
    state === "recording" ? `${MASCOT_NAME} is listening…` : state === "review" ? "Nice. Listen back or send it" : state === "coaching" ? "Coaching your answer…" : "Ready when you are";
  const mm = Math.floor(seconds / 60);
  const ss = String(Math.floor(seconds % 60)).padStart(2, "0");
  const mood: Mood = state === "recording" ? "listening" : state === "coaching" ? "thinking" : "idle";

  return (
    <div style={{ position: "absolute", inset: 0, background: C.ink, borderRadius: 28, overflow: "hidden", fontFamily: sans, color: C.dFg }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 100%, rgba(232,85,42,${live ? 0.28 : 0.12}) 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: 34, top: 28, display: "flex", alignItems: "center", gap: 14 }}>
        <Bolu size={46} mood={mood} />
        <span style={{ fontSize: 22, color: C.dMuted }}>{status}</span>
      </div>
      <div style={{ position: "absolute", right: 34, top: 34, fontFamily: sans, fontVariantNumeric: "tabular-nums", fontSize: 22, color: live ? C.dFg : C.dMuted, display: "flex", alignItems: "center", gap: 10 }}>
        {live && <span style={{ width: 12, height: 12, borderRadius: 6, background: C.ember, opacity: 0.5 + 0.5 * Math.sin(f / 6) }} />}
        {mm}:{ss} <span style={{ color: C.dMuted }}>/ 2:00</span>
      </div>
      {/* waveform */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 110, height: 150, display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
        {Array.from({ length: bars }).map((_, i) => {
          const center = 1 - Math.abs(i - bars / 2) / (bars / 2);
          const amp = live ? 0.15 + 0.85 * noise(f / 5 + i * 0.6, i) * (0.35 + center * 0.65) : state === "review" ? 0.12 + 0.5 * noise(i * 0.9, 3) * center : 0.06;
          return <div key={i} style={{ width: 9, height: Math.max(8, amp * 150), borderRadius: 5, background: live ? (i % 7 === 3 ? C.sun : C.ember) : state === "review" ? C.dMuted : C.dLine }} />;
        })}
      </div>
      {/* mic button */}
      <div style={{ position: "absolute", left: "50%", bottom: 54, marginLeft: -56, width: 112, height: 112 }}>
        {live &&
          [0, 1].map((k) => {
            const p = ((f + k * 30) % 60) / 60;
            return <div key={k} style={{ position: "absolute", inset: 0, borderRadius: 56, border: `3px solid ${C.ember}`, scale: `${1 + p * 0.8}`, opacity: 1 - p }} />;
          })}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 56,
            background: live ? C.paper : C.ember,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            scale: `${1 - pressMic * 0.1}`,
            boxShadow: `0 16px 40px -10px ${C.ember}`,
          }}
        >
          {live ? <div style={{ width: 34, height: 34, borderRadius: 8, background: C.ember }} /> : <Mic size={46} color={C.ink} strokeWidth={2.2} />}
        </div>
      </div>
    </div>
  );
};

/** Review bar shown under the studio once an answer is recorded. */
export const ReviewBar: React.FC<{ p: number; press?: number }> = ({ p, press = 0 }) => (
  <div style={{ display: "flex", gap: 14, justifyContent: "center", opacity: p, translate: `0px ${(1 - p) * 20}px`, fontFamily: sans }}>
    {[
      { t: "Listen back", I: Play, k: "ghost" },
      { t: "Re-record", I: RotateCcw, k: "ghost" },
      { t: "Get feedback", I: ArrowRight, k: "ember" },
    ].map(({ t, I, k }) => (
      <div
        key={t}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "16px 26px",
          borderRadius: 999,
          fontSize: 21,
          fontWeight: 600,
          background: k === "ember" ? C.ember : C.surface,
          color: C.ink,
          border: k === "ember" ? "none" : `1px solid ${C.line}`,
          scale: k === "ember" ? `${1 - press * 0.08}` : "1",
          flexDirection: k === "ember" ? "row-reverse" : "row",
        }}
      >
        <I size={20} strokeWidth={2.4} />
        {t}
      </div>
    ))}
  </div>
);

/** Score ring that counts up. */
export const ScoreRing: React.FC<{ value: number; size: number; dark?: boolean }> = ({ value, size, dark }) => {
  const r = 42;
  const circ = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} style={{ rotate: "-90deg" }}>
        <circle cx="50" cy="50" r={r} fill="none" stroke={dark ? C.dLine : C.paperDeep} strokeWidth="8" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={C.ember} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(circ * value) / 100} ${circ}`} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: serif, color: dark ? C.dFg : C.ink }}>
        <div style={{ fontSize: size * 0.36, lineHeight: 1 }}>{Math.round(value)}</div>
        <div style={{ fontFamily: sans, fontSize: size * 0.075, color: dark ? C.dMuted : C.muted, marginTop: 4 }}>out of 100</div>
      </div>
    </div>
  );
};

export const Bar: React.FC<{ label: string; value: number; p: number }> = ({ label, value, p }) => (
  <div style={{ fontFamily: sans }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 21, color: C.muted, marginBottom: 10 }}>
      <span>{label}</span>
      <span style={{ color: C.ink, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{Math.round(value * p)}</span>
    </div>
    <div style={{ height: 12, borderRadius: 6, background: C.paperDeep, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${value * p}%`, borderRadius: 6, background: value >= 85 ? C.sage : C.ember }} />
    </div>
  </div>
);

export const Bubble: React.FC<{ children: React.ReactNode; dark?: boolean; style?: React.CSSProperties }> = ({ children, dark, style }) => (
  <div
    style={{
      position: "relative",
      background: dark ? C.ink : C.surface,
      color: dark ? C.dFg : C.ink,
      border: dark ? "none" : `1px solid ${C.line}`,
      borderRadius: 22,
      padding: "18px 24px",
      fontFamily: sans,
      fontSize: 23,
      fontWeight: 500,
      lineHeight: 1.35,
      boxShadow: "0 14px 30px -18px rgba(22,19,15,0.35)",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Spark: React.FC<{ size?: number; color?: string }> = ({ size = 22, color = C.ember }) => <Sparkles size={size} color={color} strokeWidth={2.2} />;

export const useSp = () => {
  const f = useCurrentFrame();
  return (delay: number, cfg?: { damping?: number; stiffness?: number }) => sp(f, delay, cfg);
};
