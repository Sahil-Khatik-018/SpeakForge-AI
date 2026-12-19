import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { C, TAGLINE, sans } from "../brand";
import { Bolu } from "../components/Bolu";
import { Wordmark } from "../components/Wordmark";
import { ease, lin, pop, rand, sp } from "../lib/anim";
import { BetterCard } from "./cards";
import { Beat, Caption, EndCard, FloatCard, Label, ReelAudio, ReelBg, Sfx, Transcript } from "./kit";
import { PhoneFrame, PhonePractice } from "./Phone";

export const LAUNCH_TOTAL = 1200;

const FILL = [
  { t: "umm…", x: -300, y: -430, s: 84, r: -6, at: 2 },
  { t: "basically", x: 250, y: -520, s: 78, r: 5, at: 8 },
  { t: "like,", x: -330, y: 330, s: 92, r: 4, at: 14 },
  { t: "you know", x: 250, y: 420, s: 74, r: -4, at: 20 },
  { t: "uh…", x: 300, y: -360, s: 88, r: 7, at: 26 },
  { t: "actually", x: -260, y: 560, s: 66, r: -3, at: 32 },
  { t: "so yeah", x: 200, y: 640, s: 66, r: 4, at: 38 },
  { t: "basically", x: -280, y: -640, s: 64, r: -5, at: 44 },
];

const D = { from: 330, tap: 70, stop: 200, send: 250, result: 300, score: 360 };
const FL = { from: 790, strikes: [60, 78, 96], better: 130 };
const END = 1000;

const sfx: Sfx[] = [
  ...FILL.map((w, i) => ({ at: w.at, src: "pop", vol: 0.3 + (i % 3) * 0.05 })),
  { at: 6, src: "tick", vol: 0.5 },
  { at: 52, src: "tick", vol: 0.5 },
  { at: 80, src: "riser", vol: 0.5 },
  { at: 150, src: "boom", vol: 0.9 },
  { at: 152, src: "shimmer", vol: 0.45 },
  { at: 196, src: "swish", vol: 0.4 },
  ...[250, 262, 274].map((at) => ({ at, src: "tick", vol: 0.45 })),
  { at: D.from - 6, src: "whoosh", vol: 0.5 },
  { at: D.from + D.tap + 2, src: "click", vol: 0.8 },
  { at: D.from + D.tap + 6, src: "rec", vol: 0.4 },
  { at: D.from + D.stop + 2, src: "click", vol: 0.8 },
  { at: D.from + D.send + 2, src: "click", vol: 0.8 },
  { at: D.from + D.result - 4, src: "swish", vol: 0.4 },
  { at: D.from + D.score - 6, src: "ding", vol: 0.55 },
  { at: FL.from - 6, src: "whoosh", vol: 0.5 },
  ...FL.strikes.map((a) => ({ at: FL.from + a, src: "strike", vol: 0.45 })),
  { at: FL.from + FL.better - 4, src: "swish", vol: 0.45 },
  { at: END - 4, src: "whoosh", vol: 0.45 },
  { at: END + 6, src: "shimmer", vol: 0.35 },
  { at: END + 70, src: "pop", vol: 0.35 },
  { at: END + 152, src: "click", vol: 0.85 },
  { at: END + 154, src: "ding", vol: 0.45 },
];

export const LaunchReel: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: C.dBg }}>
      {/* 1. Hook */}
      <Beat from={0} to={150} fade={1}>
        <Hook />
      </Beat>
      {/* 2. Brand */}
      <Beat from={150} to={D.from} fade={14}>
        <BrandV />
      </Beat>
      {/* 3. Demo on the phone */}
      <Beat from={D.from} to={FL.from} fade={14}>
        <Demo />
      </Beat>
      {/* 4. Fillers caught */}
      <Beat from={FL.from} to={END} fade={14}>
        <AbsoluteFill>
          <ReelBg />
          <Caption lines={["Har “umm” pakdo.", "Better bolna seekho."]} start={6} italicLast />
          <FloatCard at={20} top={640}>
            <Label>Your answer</Label>
            <div style={{ height: 18 }} />
            <Transcript
              parts={[{ t: "So," }, { t: "umm,", filler: 0 }, { t: "I'm a final-year CS student and" }, { t: "basically", filler: 1 }, { t: "I build apps." }, { t: "Like,", filler: 2 }, { t: "my attendance app has 300 daily users." }]}
              strikes={FL.strikes}
            />
          </FloatCard>
          <BetterCard at={FL.better} top={1160} text={"“I'm a final-year CS student who builds apps people use. My attendance app has 300 daily users.”"} />
        </AbsoluteFill>
      </Beat>
      {/* 5. End */}
      <Beat from={END} to={LAUNCH_TOTAL} fade={1}>
        <AbsoluteFill>
          <ReelBg />
          <EndCard start={0} clickAt={150} />
        </AbsoluteFill>
      </Beat>
      <ReelAudio music="reel-launch.wav" sfx={sfx} total={LAUNCH_TOTAL} />
    </AbsoluteFill>
  );
};

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const suck = ease(f, [112, 148], [0, 1], Easing.bezier(0.7, 0, 0.84, 0));
  return (
    <AbsoluteFill>
      <ReelBg dark />
      <AbsoluteFill style={{ opacity: 1 - suck, scale: `${1 - suck * 0.3}` }}>
        <Caption lines={["Answer pata hai,", "par bolte waqt", "atak jaate ho?"]} start={4} size={96} dark italicLast top={770} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        {FILL.map((w, i) => {
          if (f < w.at) return null;
          const p = pop(f, w.at);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                translate: `${w.x * (1 - suck) + Math.sin((f + i * 20) / 30) * 8}px ${w.y * (1 - suck) + Math.cos((f + i * 13) / 26) * 6}px`,
                rotate: `${w.r * (1 - suck) + suck * (rand(i) * 120 - 60)}deg`,
                scale: `${Math.max(0, p) * (1 - suck * 0.95)}`,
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
        <div style={{ position: "absolute", width: 40, height: 40, borderRadius: 20, background: C.sun, boxShadow: `0 0 60px 30px ${C.ember}`, scale: `${interpolate(f, [126, 148, 150], [0, 0.6, 1.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}`, opacity: f > 124 ? 1 : 0 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const BrandV: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = ease(f, [0, 70], [2.8, 1], Easing.bezier(0.22, 1, 0.36, 1));
  const flash = ease(f, [0, 16], [1, 0]);
  return (
    <AbsoluteFill>
      <ReelBg dark />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, rgba(255,200,87,${0.55 * flash}) 0%, rgba(232,85,42,${0.35 * flash}) 25%, transparent 60%)` }} />
      <AbsoluteFill style={{ alignItems: "center", scale: `${zoom}`, transformOrigin: "50% 40%" }}>
        <div style={{ position: "absolute", top: 470, scale: `${pop(f, 0)}` }}>
          <Bolu size={260} mood={f > 50 ? "wave" : "idle"} glow={0.8} />
        </div>
        <div style={{ position: "absolute", top: 860 }}>
          <Wordmark size={150} color={C.dFg} start={30} />
        </div>
        <div style={{ position: "absolute", top: 1060, display: "flex", gap: 24, fontFamily: sans, fontWeight: 500, fontSize: 60, letterSpacing: "-0.03em" }}>
          {TAGLINE.map((w, i) => {
            const p = sp(f, 100 + i * 12, { damping: 200, stiffness: 120 });
            return (
              <span key={w} style={{ opacity: p, translate: `0px ${(1 - p) * 26}px`, filter: `blur(${(1 - p) * 8}px)`, color: i === 2 ? C.dEmber : C.dMuted }}>
                {w}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Demo: React.FC = () => {
  const f = useCurrentFrame();
  const reveal = sp(f, 0, { damping: 200, stiffness: 60 });
  const ph = sp(f, 8, { damping: 22, stiffness: 70 });
  // Camera: lift the phone so the mic sits mid-screen while recording, then settle for the score.
  const cam = sp(f, 50, { damping: 200, stiffness: 60 }) * (1 - sp(f, D.result - 20, { damping: 200, stiffness: 70 }));
  const swap = sp(f, D.result - 14, { damping: 200, stiffness: 120 });
  const scale = 1.7;
  const left = (1080 - 414 * scale) / 2;
  const micX = left + 207 * scale;
  const micY = 500 + 485 * scale;
  const tapPulse = (at: number) => {
    const p = lin(f, [at + 2, at + 30], [0, 1]);
    return f < at + 2 || f > at + 30 ? null : (
      <div style={{ position: "absolute", left: micX - 60, top: micY - 60, width: 120, height: 120, borderRadius: 60, background: "rgba(22,19,15,0.18)", border: "3px solid rgba(255,255,255,0.8)", scale: `${0.4 + p * 0.9}`, opacity: 1 - p }} />
    );
  };
  const sendY = 500 + 598 * scale;
  return (
    <AbsoluteFill style={{ clipPath: `circle(${reveal * 140}% at 50% 50%)` }}>
      <ReelBg />
      <AbsoluteFill style={{ opacity: 1 - swap }}>
        <Caption lines={["Bas bolo."]} start={10} size={120} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: swap }}>
        <Caption lines={["Seconds me", "feedback."]} start={D.result - 10} size={112} italicLast />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left,
          top: 500,
          transform: `translateY(${(1 - ph) * 700}px) perspective(2400px) rotateX(${(1 - ph) * 20}deg) scale(${1 + cam * 0.04})`,
          transformOrigin: "50% 60%",
        }}
      >
        <PhoneFrame scale={scale}>
          <PhonePractice cues={{ tap: D.tap, stop: D.stop, send: D.send, result: D.result, score: D.score }} />
        </PhoneFrame>
      </div>
      {tapPulse(D.tap)}
      {tapPulse(D.stop)}
      {f >= D.send + 2 && f <= D.send + 30 && (
        <div style={{ position: "absolute", left: 540 - 60, top: sendY - 60, width: 120, height: 120, borderRadius: 60, border: "3px solid rgba(255,255,255,0.9)", background: "rgba(22,19,15,0.18)", scale: `${0.4 + lin(f, [D.send + 2, D.send + 30], [0, 1]) * 0.9}`, opacity: 1 - lin(f, [D.send + 2, D.send + 30], [0, 1]) }} />
      )}
    </AbsoluteFill>
  );
};
