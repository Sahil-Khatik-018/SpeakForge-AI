import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { ArrowRight } from "lucide-react";
import { C, TAGLINE, mono, sans } from "../brand";
import { Ambient, ClickRipple, Cursor } from "../components/Chrome";
import { Bolu } from "../components/Bolu";
import { Wordmark } from "../components/Wordmark";
import { ease, lin, pop, sp } from "../lib/anim";

export const OUTRO_CUES = { tagline: [70, 80, 90], cta: 112, click: 214 };

export type OutroProps = { siteUrl: string };

export const Outro: React.FC<OutroProps> = ({ siteUrl }) => {
  const f = useCurrentFrame();
  const O = OUTRO_CUES;
  const reveal = sp(f, 0, { damping: 200, stiffness: 60 });
  const bolu = pop(f, 14);
  const cta = sp(f, O.cta, { damping: 18, stiffness: 110 });
  const toBtn = ease(f, [150, 206], [0, 1], Easing.bezier(0.45, 0, 0.2, 1));
  const press = Math.max(0, 1 - Math.abs(f - O.click - 3) / 4);
  const pressed = f > O.click + 2;
  const btn = { x: 960, y: 812 };

  return (
    <AbsoluteFill style={{ clipPath: `circle(${reveal * 130}% at 50% 45%)` }}>
      <Ambient intensity={1.2} />
      <AbsoluteFill style={{ alignItems: "center", fontFamily: sans }}>
        <div style={{ position: "absolute", top: 150, scale: `${bolu}`, transformOrigin: "50% 100%" }}>
          <Bolu size={220} mood={pressed ? "happy" : "wave"} glow={0.6} />
        </div>
        <div style={{ position: "absolute", top: 470 }}>
          <Wordmark size={150} color={C.ink} start={26} />
        </div>
        <div style={{ position: "absolute", top: 650, display: "flex", gap: 28, fontWeight: 500, fontSize: 54, letterSpacing: "-0.03em" }}>
          {TAGLINE.map((w, i) => {
            const p = sp(f, O.tagline[i], { damping: 200, stiffness: 120 });
            return (
              <span key={w} style={{ opacity: p, translate: `0px ${(1 - p) * 24}px`, filter: `blur(${(1 - p) * 8}px)`, color: i === 2 ? C.ember : C.muted }}>
                {w}
              </span>
            );
          })}
        </div>

        {/* CTA */}
        <div
          style={{
            position: "absolute",
            top: btn.y - 50,
            display: "flex",
            alignItems: "center",
            gap: 16,
            height: 100,
            padding: "0 48px 0 54px",
            borderRadius: 999,
            background: pressed ? C.ember : C.ink,
            color: pressed ? C.ink : C.paper,
            fontSize: 40,
            fontWeight: 600,
            letterSpacing: "-0.02em",
            opacity: cta,
            scale: `${(0.85 + cta * 0.15) * (1 - press * 0.06)}`,
            boxShadow: `0 30px 60px -24px ${pressed ? C.ember : "rgba(22,19,15,0.6)"}`,
          }}
        >
          Start practicing free
          <ArrowRight size={40} strokeWidth={2.6} style={{ translate: `${pressed ? 6 : 0}px 0px` }} />
        </div>
        <div style={{ position: "absolute", top: btn.y + 76, fontSize: 28, color: C.muted, opacity: sp(f, O.cta + 16) }}>
          {siteUrl ? <span style={{ fontFamily: mono, color: C.ink }}>{siteUrl}</span> : "Free to start · Sign in with Google"}
        </div>

        <ClickRipple x={btn.x} y={btn.y} at={O.click + 3} />
        <Cursor
          x={1500 + (btn.x + 120 - 1500) * toBtn - 4}
          y={1100 + (btn.y - 1100) * toBtn - 3}
          press={press}
          opacity={lin(f, [146, 156], [0, 1]) * (1 - lin(f, [O.click + 40, O.click + 60], [0, 1]))}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
