import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { ArrowRight } from "lucide-react";
import { C, MASCOT_NAME, TAGLINE, sans, serif, serifItalic } from "../brand";
import { Bolu, Mood } from "../components/Bolu";
import { Wordmark } from "../components/Wordmark";
import { Words } from "../components/Text";
import { ease, lin, pop, sp } from "../lib/anim";

// Vertical (1080x1920) building blocks shared by the Reels.
// Safe zone: Instagram/YouTube cover roughly the top 200px and bottom 380px with their own UI.
export const RW = 1080;
export const RH = 1920;
export const MASTER = 0.68;

export type Sfx = { at: number; src: string; vol: number };

/** Music bed + sound effects for a reel. */
export const ReelAudio: React.FC<{ music: string; sfx: Sfx[]; total: number }> = ({ music, sfx, total }) => (
  <>
    <Audio src={staticFile(`audio/${music}`)} volume={(f) => interpolate(f, [0, 20, 150, 170, total - 60, total], [0, 0.45, 0.5, 0.7, 0.7, 0.5], { extrapolateRight: "clamp" }) * MASTER} />
    {sfx.map((c, i) => (
      <Sequence key={i} name={`sfx ${c.src}`} from={Math.max(0, Math.round(c.at))} layout="none">
        <Audio src={staticFile(`audio/${c.src}.wav`)} volume={c.vol * MASTER} />
      </Sequence>
    ))}
  </>
);

/** A scene window inside a reel: shows children between from..to, with a soft cross-fade. */
export const Beat: React.FC<{ from: number; to: number; children: React.ReactNode; fade?: number }> = ({ from, to, children, fade = 12 }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f > to + fade) return null;
  const o = lin(f, [from, from + fade], [0, 1]) * (1 - lin(f, [to, to + fade], [0, 1]));
  return (
    <Sequence from={from} durationInFrames={to - from + fade} layout="absolute-fill">
      <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>
    </Sequence>
  );
};

/** Background: paper or ink with slow ember glow. */
export const ReelBg: React.FC<{ dark?: boolean }> = ({ dark }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  return (
    <AbsoluteFill style={{ background: dark ? C.dBg : C.paper, overflow: "hidden" }}>
      {[0, 1].map((k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            width: 1400,
            height: 1400,
            borderRadius: "50%",
            left: -160 + Math.sin(t * 0.3 + k * 2) * 220 + k * 400,
            top: 200 + Math.cos(t * 0.25 + k) * 260 + k * 700,
            background: `radial-gradient(circle, ${k ? C.sun : C.ember} 0%, transparent 62%)`,
            opacity: dark ? 0.16 : 0.12,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

/** Big top caption (kinetic). Lines are separate strings; `accent` colours one word index per line. */
export const Caption: React.FC<{
  lines: string[];
  start: number;
  top?: number;
  size?: number;
  dark?: boolean;
  italicLast?: boolean;
  accent?: { line: number; word: number };
}> = ({ lines, start, top = 230, size = 104, dark, italicLast, accent }) => (
  <div style={{ position: "absolute", top, left: 80, right: 80, textAlign: "center" }}>
    {lines.map((l, i) => (
      <Words
        key={i}
        text={l}
        start={start + i * 14}
        gap={5}
        style={{
          justifyContent: "center",
          fontFamily: italicLast && i === lines.length - 1 ? serifItalic : serif,
          fontSize: size,
          lineHeight: 1.02,
          letterSpacing: "-0.02em",
          color: italicLast && i === lines.length - 1 ? (dark ? C.dEmber : C.ember) : dark ? C.dFg : C.ink,
        }}
        wordStyle={(w) => (accent && accent.line === i && accent.word === w ? { color: dark ? C.dEmber : C.ember } : {})}
      />
    ))}
  </div>
);

/** Small pill label like "Attempt 1". */
export const Tag: React.FC<{ children: React.ReactNode; at: number; dark?: boolean; tone?: "ember" | "sage" | "plain" }> = ({ children, at, dark, tone = "plain" }) => {
  const f = useCurrentFrame();
  const p = pop(f, at);
  const bg = tone === "ember" ? C.ember : tone === "sage" ? C.sage : dark ? C.dCard2 : C.ink;
  const fg = tone === "ember" ? C.ink : tone === "sage" ? C.paper : dark ? C.dFg : C.paper;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "14px 30px", borderRadius: 999, background: bg, color: fg, fontFamily: sans, fontWeight: 600, fontSize: 38, letterSpacing: "-0.01em", scale: `${Math.max(0, p)}` }}>
      {children}
    </span>
  );
};

/** Floating card with spring entrance. */
export const FloatCard: React.FC<{
  at: number;
  top: number;
  width?: number;
  dark?: boolean;
  children: React.ReactNode;
  from?: "bottom" | "right" | "left";
  style?: React.CSSProperties;
}> = ({ at, top, width = 920, dark, children, from = "bottom", style }) => {
  const f = useCurrentFrame();
  const p = sp(f, at, { damping: 22, stiffness: 90 });
  const drift = Math.sin((f + at) / 50) * 5;
  const off = from === "bottom" ? `translateY(${(1 - p) * 260}px)` : `translateX(${(from === "right" ? 1 : -1) * (1 - p) * 500}px)`;
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: (RW - width) / 2,
        width,
        background: dark ? C.dCard : C.surface,
        border: `1px solid ${dark ? C.dLine : C.line}`,
        borderRadius: 40,
        padding: "40px 46px",
        color: dark ? C.dFg : C.ink,
        fontFamily: sans,
        opacity: Math.min(1, p * 1.5),
        transform: `perspective(2000px) ${off} translateY(${drift}px) rotateX(${(1 - p) * 16}deg) scale(${0.94 + p * 0.06})`,
        boxShadow: dark ? "0 50px 90px -40px rgba(0,0,0,0.7)" : "0 50px 90px -40px rgba(22,19,15,0.35)",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Label: React.FC<{ children: React.ReactNode; dark?: boolean; color?: string }> = ({ children, dark, color }) => (
  <div style={{ fontFamily: sans, fontSize: 26, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: color || (dark ? C.dMuted : C.muted) }}>{children}</div>
);

/** Big score ring for vertical cards. */
export const BigRing: React.FC<{ value: number; size: number; dark?: boolean; color?: string }> = ({ value, size, dark, color = C.ember }) => {
  const r = 42;
  const circ = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg viewBox="0 0 100 100" width={size} height={size} style={{ rotate: "-90deg" }}>
        <circle cx="50" cy="50" r={r} fill="none" stroke={dark ? C.dLine : C.paperDeep} strokeWidth="9" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(circ * value) / 100} ${circ}`} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: serif, fontSize: size * 0.4, color: dark ? C.dFg : C.ink }}>{Math.round(value)}</div>
    </div>
  );
};

/** Bolu with a speech bubble. */
export const BoluSays: React.FC<{ at: number; mood: Mood; text: string; dark?: boolean; size?: number }> = ({ at, mood, text, dark, size = 150 }) => {
  const f = useCurrentFrame();
  const p = pop(f, at);
  const q = pop(f, at + 8);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 22 }}>
      <div style={{ scale: `${Math.max(0, p)}`, transformOrigin: "50% 100%" }}>
        <Bolu size={size} mood={mood} />
      </div>
      <div
        style={{
          scale: `${Math.max(0, q)}`,
          transformOrigin: "0% 100%",
          background: dark ? C.paper : C.ink,
          color: dark ? C.ink : C.dFg,
          padding: "24px 32px",
          borderRadius: "34px 34px 34px 8px",
          fontFamily: sans,
          fontWeight: 500,
          fontSize: 40,
          lineHeight: 1.25,
          maxWidth: 620,
          marginBottom: size * 0.35,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Transcript with fillers highlighted then struck through. Segments with `filler` index get marked. */
export const Transcript: React.FC<{ parts: { t: string; filler?: number }[]; strikes: number[]; size?: number; reveal?: number[]; markAt?: number }> = ({ parts, strikes, size = 40, reveal, markAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontFamily: sans, fontSize: size, lineHeight: 1.55, letterSpacing: "-0.01em" }}>
      {parts.map((w, i) => {
        const shown = reveal ? f >= reveal[i] : true;
        const vis = reveal ? sp(f, reveal[i], { damping: 200, stiffness: 200 }) : 1;
        if (!shown) return null;
        if (w.filler === undefined) return <span key={i} style={{ opacity: vis }}>{w.t} </span>;
        const at = strikes[w.filler] ?? 99999;
        const hl = reveal ? pop(f, reveal[i]) : markAt !== undefined ? sp(f, markAt + w.filler * 6, { damping: 200, stiffness: 160 }) : sp(f, at - 18, { damping: 200, stiffness: 160 });
        const strike = ease(f, [at, at + 12], [0, 1]);
        return (
          <span key={i}>
            <span style={{ position: "relative", color: C.emberDeep, background: `rgba(249,217,201,${Math.min(1, hl)})`, borderRadius: 10, padding: "0 8px", opacity: 1 - strike * 0.45 }}>
              {w.t}
              <span style={{ position: "absolute", left: 6, right: 6, top: "54%", height: 5, borderRadius: 3, background: C.ember, scale: `${strike} 1`, transformOrigin: "0% 50%" }} />
            </span>{" "}
          </span>
        );
      })}
    </div>
  );
};

/** Closing card: Bolu, wordmark, tagline, CTA, "Link in bio". */
export const EndCard: React.FC<{ start: number; line?: string; dark?: boolean; clickAt?: number }> = ({ start, line, dark, clickAt }) => {
  const f = useCurrentFrame() - start;
  const press = clickAt === undefined ? 0 : Math.max(0, 1 - Math.abs(f - clickAt - 3) / 4);
  const pressed = clickAt !== undefined && f > clickAt + 2;
  const cta = sp(f, 70, { damping: 18, stiffness: 110 });
  const toBtn = ease(f, [92, 140], [0, 1], Easing.bezier(0.45, 0, 0.2, 1));
  const fg = dark ? C.dFg : C.ink;
  return (
    <AbsoluteFill style={{ alignItems: "center", fontFamily: sans }}>
      <div style={{ position: "absolute", top: 330, scale: `${Math.max(0, pop(f, 4))}`, transformOrigin: "50% 100%" }}>
        <Bolu size={260} mood={pressed ? "happy" : "wave"} glow={0.6} />
      </div>
      <div style={{ position: "absolute", top: 720 }}>
        <Wordmark size={150} color={fg} start={start + 16} />
      </div>
      {line ? (
        <div style={{ position: "absolute", top: 905, left: 90, right: 90, textAlign: "center" }}>
          <Words text={line} start={start + 40} gap={4} style={{ justifyContent: "center", fontFamily: serif, fontSize: 70, lineHeight: 1.08, color: dark ? C.dMuted : C.muted }} />
        </div>
      ) : (
        <div style={{ position: "absolute", top: 915, display: "flex", gap: 24, fontWeight: 500, fontSize: 56, letterSpacing: "-0.03em" }}>
          {TAGLINE.map((w, i) => {
            const p = sp(f, 40 + i * 10, { damping: 200, stiffness: 120 });
            return (
              <span key={w} style={{ opacity: p, translate: `0px ${(1 - p) * 24}px`, color: i === 2 ? C.ember : dark ? C.dMuted : C.muted }}>
                {w}
              </span>
            );
          })}
        </div>
      )}
      <div
        style={{
          position: "absolute",
          top: 1110,
          display: "flex",
          alignItems: "center",
          gap: 16,
          height: 116,
          padding: "0 54px 0 60px",
          borderRadius: 999,
          background: pressed || dark ? C.ember : C.ink,
          color: pressed || dark ? C.ink : C.paper,
          fontSize: 46,
          fontWeight: 600,
          letterSpacing: "-0.02em",
          opacity: cta,
          scale: `${(0.85 + cta * 0.15) * (1 - press * 0.06)}`,
          boxShadow: `0 30px 60px -24px ${pressed ? C.ember : "rgba(22,19,15,0.6)"}`,
        }}
      >
        Start practicing free <ArrowRight size={46} strokeWidth={2.6} />
      </div>
      <div style={{ position: "absolute", top: 1262, fontSize: 38, fontWeight: 600, color: dark ? C.dFg : C.ink, opacity: sp(f, 90), letterSpacing: "-0.01em" }}>
        Link in bio ↗
      </div>
      {clickAt !== undefined && (
        <div
          style={{
            position: "absolute",
            left: 1000 + (700 - 1000) * toBtn,
            top: 1500 + (1168 - 1500) * toBtn,
            opacity: lin(f, [88, 96], [0, 1]) * (1 - lin(f, [clickAt + 30, clickAt + 46], [0, 1])),
            scale: `${1 - press * 0.14}`,
            filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.28))",
          }}
        >
          <svg width="52" height="64" viewBox="0 0 22 27">
            <path d="M2 1.5v20.2l5.3-5 3.4 8 3.1-1.3-3.3-7.9h7.3z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
        </div>
      )}
    </AbsoluteFill>
  );
};

export { MASCOT_NAME };
