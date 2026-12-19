import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, sans, serif, serifItalic } from "../brand";
import { Ambient } from "../components/Chrome";
import { Chip, Spark } from "../components/AppUI";
import { Words } from "../components/Text";
import { ease, lin, pop, sp } from "../lib/anim";

export const FILLER_CUES = { strikes: [70, 90, 110, 130], chips: 158, better: 196 };

// A real-sounding answer, with the filler words marked.
const TRANSCRIPT: { t: string; filler?: number }[] = [
  { t: "So," },
  { t: "umm,", filler: 0 },
  { t: "I'm a final-year computer science student, and" },
  { t: "basically", filler: 1 },
  { t: "I love building things people use." },
  { t: "Like,", filler: 2 },
  { t: "last semester I built an attendance app that," },
  { t: "basically,", filler: 3 },
  { t: "300 students now use every day." },
];

export const Fillers: React.FC = () => {
  const f = useCurrentFrame();
  const enter = sp(f, 0, { damping: 200, stiffness: 70 });
  const card = sp(f, 16, { damping: 22, stiffness: 80 });
  const better = sp(f, FILLER_CUES.better, { damping: 20, stiffness: 90 });
  const float = Math.sin(f / 50) * 6;

  return (
    <AbsoluteFill style={{ translate: `0px ${(1 - enter) * 1080}px`, borderRadius: (1 - enter) * 60, overflow: "hidden", boxShadow: "0 -40px 80px rgba(0,0,0,0.25)" }}>
      <Ambient intensity={1} glow={C.ember} />

      <div style={{ position: "absolute", left: 130, top: 300, width: 640 }}>
        <Words text="Every filler." start={14} gap={8} style={{ fontFamily: serif, fontSize: 124, color: C.ink, lineHeight: 1, letterSpacing: "-0.02em" }} />
        <Words text="Caught." start={30} style={{ fontFamily: serifItalic, fontSize: 124, color: C.ember, lineHeight: 1.05 }} />
        <div style={{ height: 34 }} />
        <Words
          text="See exactly what slowed you down, then hear a sharper way to say it."
          start={50}
          gap={2}
          style={{ fontFamily: sans, fontSize: 36, color: C.muted, lineHeight: 1.35, letterSpacing: "-0.01em" }}
        />
      </div>

      {/* Transcript card */}
      <div
        style={{
          position: "absolute",
          left: 860,
          top: 150,
          width: 940,
          transform: `perspective(2200px) rotateY(${-14 + card * 8}deg) rotateX(${4 - card * 2}deg) translateX(${(1 - card) * 260}px) translateY(${float}px)`,
          opacity: card,
          background: C.surface,
          border: `1px solid ${C.line}`,
          borderRadius: 30,
          padding: "36px 42px",
          boxShadow: "0 60px 100px -40px rgba(22,19,15,0.35)",
          fontFamily: sans,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <span style={{ fontSize: 20, fontWeight: 600, color: C.muted, letterSpacing: "0.08em" }}>YOUR ANSWER</span>
          <span style={{ fontSize: 20, color: C.muted }}>0:46</span>
        </div>
        <div style={{ fontSize: 33, lineHeight: 1.55, color: C.ink, letterSpacing: "-0.01em" }}>
          {TRANSCRIPT.map((w, i) => {
            if (w.filler === undefined) return <span key={i}>{w.t} </span>;
            const at = FILLER_CUES.strikes[w.filler];
            const hl = sp(f, at - 18, { damping: 200, stiffness: 160 });
            const strike = ease(f, [at, at + 12], [0, 1]);
            return (
              <span key={i}>
                <span style={{ position: "relative", color: hl > 0.5 ? C.emberDeep : C.ink, background: `rgba(249,217,201,${hl})`, borderRadius: 8, padding: "0 6px", opacity: 1 - strike * 0.45 }}>
                  {w.t}
                  <span style={{ position: "absolute", left: 4, right: 4, top: "54%", height: 4, borderRadius: 2, background: C.ember, scale: `${strike} 1`, transformOrigin: "0% 50%" }} />
                </span>{" "}
              </span>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 26, alignItems: "center" }}>
          <span style={{ fontSize: 20, color: C.muted, marginRight: 6 }}>Filler words</span>
          {["“basically” ×2", "“umm” ×1", "“like” ×1"].map((t, i) => (
            <span key={t} style={{ scale: `${pop(f, FILLER_CUES.chips + i * 5)}`, display: "inline-block" }}>
              <Chip tone="ember">{t}</Chip>
            </span>
          ))}
        </div>
      </div>

      {/* Say it better */}
      <div
        style={{
          position: "absolute",
          left: 1010,
          top: 690,
          width: 800,
          transform: `perspective(2200px) rotateY(${-10 + better * 6}deg) translateY(${(1 - better) * 180 - float}px) scale(${0.9 + better * 0.1})`,
          opacity: Math.min(1, better * 1.6),
          background: C.ink,
          color: C.dFg,
          borderRadius: 30,
          padding: "30px 38px",
          boxShadow: "0 60px 100px -40px rgba(22,19,15,0.5)",
          fontFamily: sans,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 20, fontWeight: 600, color: C.sun, letterSpacing: "0.08em" }}>
          <Spark size={22} color={C.sun} /> SAY IT BETTER
        </div>
        <div style={{ fontSize: 31, lineHeight: 1.45, marginTop: 14 }}>
          “I&apos;m a final-year CS student who builds things people use. Last semester, my attendance app reached{" "}
          <span style={{ color: C.dEmber }}>300 daily users</span>.”
        </div>
        <div style={{ height: 4, marginTop: 20, borderRadius: 2, background: C.dLine, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${lin(f, [FILLER_CUES.better + 20, FILLER_CUES.better + 110], [0, 100])}%`, background: C.ember }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
