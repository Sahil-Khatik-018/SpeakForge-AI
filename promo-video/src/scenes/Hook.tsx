import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { C, sans, serif, serifItalic } from "../brand";
import { Ambient } from "../components/Chrome";
import { Words } from "../components/Text";
import { ease, pop, rand, sp } from "../lib/anim";

// The fillers that pile up. Positions are fixed so the layout is designed, not random.
export const FILLERS = [
  { t: "umm…", x: -560, y: -250, s: 92, r: -6, at: 186 },
  { t: "basically", x: 470, y: -280, s: 84, r: 5, at: 196 },
  { t: "like,", x: -690, y: 120, s: 100, r: 4, at: 205 },
  { t: "you know", x: 560, y: 160, s: 80, r: -4, at: 213 },
  { t: "uh…", x: -150, y: 300, s: 96, r: 7, at: 220 },
  { t: "actually", x: 120, y: -330, s: 70, r: -3, at: 227 },
  { t: "so yeah", x: -520, y: 390, s: 72, r: -6, at: 233 },
  { t: "basically", x: 330, y: 350, s: 76, r: 3, at: 238 },
  { t: "I mean", x: 760, y: -40, s: 66, r: 6, at: 243 },
  { t: "kind of", x: -800, y: -80, s: 64, r: -5, at: 248 },
];
export const HOOK_WORD_TICKS = [12, 24, 36, 48, 108, 118, 128, 138, 148];

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const suck = ease(f, [292, 352], [0, 1], Easing.bezier(0.7, 0, 0.84, 0)); // pull everything into the spark point
  const lineUp = sp(f, 96, { damping: 200, stiffness: 80 });
  const chaos = sp(f, 180, { damping: 200, stiffness: 60 });

  return (
    <AbsoluteFill style={{ background: C.dBg }}>
      <Ambient dark intensity={0.6 + chaos * 0.6} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", scale: `${1 - suck * 0.35}`, opacity: 1 - suck }}>
        <div
          style={{
            textAlign: "center",
            translate: `0px ${-lineUp * 70}px`,
            opacity: 1 - chaos * 0.82,
            filter: `blur(${chaos * 6}px)`,
            scale: `${1 - chaos * 0.06}`,
          }}
        >
          <Words
            text="You know the answer."
            start={12}
            gap={12}
            style={{ justifyContent: "center", fontFamily: serif, fontSize: 168, lineHeight: 1, color: C.dFg, letterSpacing: "-0.02em" }}
          />
          <div style={{ height: 30 }} />
          <Words
            text="But it comes out as…"
            start={108}
            gap={10}
            style={{ justifyContent: "center", fontFamily: serifItalic, fontSize: 96, lineHeight: 1, color: C.dMuted }}
            wordStyle={(i) => (i === 4 ? { color: C.dEmber } : {})}
          />
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        {FILLERS.map((w, i) => {
          const p = pop(f, w.at);
          const drift = Math.sin((f + i * 20) / 30) * 8;
          const pull = suck;
          const x = w.x * (1 - pull) + drift;
          const y = w.y * (1 - pull) + Math.cos((f + i * 13) / 26) * 6;
          if (f < w.at) return null;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                translate: `${x}px ${y}px`,
                rotate: `${w.r * (1 - pull) + pull * (rand(i) * 120 - 60)}deg`,
                scale: `${Math.max(0, p) * (1 - pull * 0.95)}`,
                opacity: Math.min(1, p * 1.4) * (1 - pull * 0.6),
                fontFamily: sans,
                fontWeight: 600,
                fontSize: w.s,
                letterSpacing: "-0.03em",
                color: i % 3 === 0 ? C.dEmber : C.dFg,
                padding: "0.12em 0.42em 0.18em",
                borderRadius: 999,
                background: i % 3 === 0 ? "rgba(240,104,58,0.12)" : "rgba(243,237,227,0.06)",
                border: `2px solid ${i % 3 === 0 ? "rgba(240,104,58,0.45)" : "rgba(243,237,227,0.14)"}`,
                whiteSpace: "nowrap",
              }}
            >
              {w.t}
            </div>
          );
        })}
        {/* The spark point everything collapses into */}
        <div
          style={{
            position: "absolute",
            width: 40,
            height: 40,
            borderRadius: 20,
            background: C.sun,
            boxShadow: `0 0 60px 30px ${C.ember}`,
            scale: `${interpolate(f, [320, 358, 360], [0, 0.6, 1.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}`,
            opacity: f > 318 ? 1 : 0,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
