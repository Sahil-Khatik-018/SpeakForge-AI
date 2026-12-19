import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { C, TAGLINE, sans } from "../brand";
import { Bolu } from "../components/Bolu";
import { Ambient } from "../components/Chrome";
import { Wordmark } from "../components/Wordmark";
import { ease, pop, sp } from "../lib/anim";

export const BRAND_TAGLINE_AT = [118, 130, 142];

export const Brand: React.FC = () => {
  const f = useCurrentFrame();
  // Camera: starts tight on the spark, pulls back to reveal the full lockup.
  const zoom = ease(f, [0, 80], [3.2, 1], Easing.bezier(0.22, 1, 0.36, 1));
  const ignite = pop(f, 0);
  const slide = sp(f, 34, { damping: 200, stiffness: 70 });
  const flash = ease(f, [0, 16], [1, 0]);
  const exit = sp(f, 214, { damping: 200, stiffness: 120 });

  return (
    <AbsoluteFill style={{ background: C.dBg }}>
      <Ambient dark intensity={1.3} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(255,200,87,${0.55 * flash}) 0%, rgba(232,85,42,${0.35 * flash}) 25%, transparent 60%)` }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", scale: `${zoom * (1 + exit * 0.08)}`, opacity: 1 - exit, filter: `blur(${exit * 10}px)` }}>
        <div style={{ display: "flex", alignItems: "center", translate: "0px -40px" }}>
          <div style={{ scale: `${ignite}`, marginRight: 34 * slide, translate: "0px -6px" }}>
            <Bolu size={190} mood={f > 60 ? "wave" : "idle"} glow={1 - slide * 0.5} />
          </div>
          <div style={{ width: 1112 * slide, overflow: "visible", display: "flex" }}>
            <Wordmark size={190} color={C.dFg} start={40} />
          </div>
        </div>
        <div style={{ position: "absolute", top: 640, display: "flex", gap: 34, fontFamily: sans, fontWeight: 500, fontSize: 64, letterSpacing: "-0.03em" }}>
          {TAGLINE.map((w, i) => {
            const p = sp(f, BRAND_TAGLINE_AT[i], { damping: 200, stiffness: 120 });
            return (
              <span key={w} style={{ opacity: p, translate: `0px ${(1 - p) * 30}px`, filter: `blur(${(1 - p) * 8}px)`, color: i === 2 ? C.dEmber : C.dMuted }}>
                {w}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
