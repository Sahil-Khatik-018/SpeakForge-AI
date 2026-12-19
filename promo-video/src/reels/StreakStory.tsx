import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { Lock, Unlock, TrendingUp } from "lucide-react";
import { C, sans, serif } from "../brand";
import { Mood } from "../components/Bolu";
import { ease, lin, pop, sp } from "../lib/anim";
import { Beat, BigRing, BoluSays, Caption, EndCard, FloatCard, Label, ReelAudio, ReelBg, Sfx, Tag } from "./kit";

// "Confidence isn't built in a day": Day 1 → Day 3 → Day 7 with Bolu cheering you on (dark theme).
export const STREAK_TOTAL = 1200;
const D1 = 140, D3 = 400, D7 = 640, END = 900;

const sfx: Sfx[] = [
  { at: 4, src: "tick", vol: 0.5 },
  { at: 18, src: "tick", vol: 0.5 },
  { at: 106, src: "riser", vol: 0.45 },
  { at: D1, src: "boom", vol: 0.55 },
  { at: D1 + 4, src: "pop", vol: 0.4 },
  { at: D1 + 100, src: "tick", vol: 0.4 },
  { at: D1 + 150, src: "pop", vol: 0.35 },
  { at: D3 - 6, src: "whoosh", vol: 0.5 },
  { at: D3 + 4, src: "pop", vol: 0.4 },
  ...[0, 1, 2].map((k) => ({ at: D3 + 60 + k * 8, src: "tick", vol: 0.4 })),
  { at: D3 + 140, src: "unlock", vol: 0.55 },
  { at: D7 - 6, src: "whoosh", vol: 0.5 },
  { at: D7 + 4, src: "pop", vol: 0.4 },
  ...[0, 1, 2, 3, 4, 5, 6].map((k) => ({ at: D7 + 60 + k * 6, src: "tick", vol: 0.36 })),
  { at: D7 + 104, src: "ding", vol: 0.5 },
  { at: D7 + 170, src: "pop", vol: 0.35 },
  { at: END - 4, src: "whoosh", vol: 0.45 },
  { at: END + 6, src: "shimmer", vol: 0.4 },
  { at: END + 70, src: "pop", vol: 0.35 },
];

const Week: React.FC<{ filled: number; at: number }> = ({ filled, at }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", gap: 14, marginTop: 20 }}>
      {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => {
        const on = i < filled ? Math.max(0, pop(f, at + i * (filled > 3 ? 6 : 8))) : 0;
        return (
          <div key={i} style={{ flex: 1, textAlign: "center" }}>
            <div style={{ aspectRatio: "1", borderRadius: 18, background: C.dCard2, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: C.ember, scale: `${on}` }} />
            </div>
            <div style={{ fontSize: 24, color: C.dMuted, marginTop: 10 }}>{d}</div>
          </div>
        );
      })}
    </div>
  );
};

const Day: React.FC<{ day: number; score: number; streak: number; mood: Mood; line: string; extra?: React.ReactNode; trend?: boolean }> = ({ day, score, streak, mood, line, extra, trend }) => {
  const f = useCurrentFrame();
  const v = score * ease(f, [16, 96], [0, 1], Easing.bezier(0.22, 1, 0.36, 1));
  const pts = [58, 61, 67, 66, 72, 77, 82];
  const shown = trend ? pts : [];
  const draw = ease(f, [70, 170], [0, 1], Easing.bezier(0.45, 0, 0.2, 1));
  const cw = 780, ch = 150, lo = 55, hi = 85;
  const path = shown.map((s, i) => `${i ? "L" : "M"}${(i / (pts.length - 1)) * cw} ${ch - ((s - lo) / (hi - lo)) * ch}`).join(" ");
  return (
    <AbsoluteFill>
      <ReelBg dark />
      <div style={{ position: "absolute", top: 220, width: "100%", textAlign: "center" }}>
        <Tag at={2} tone="ember">Day {day}</Tag>
      </div>
      <FloatCard at={10} top={350} dark>
        <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
          <BigRing value={v} size={230} dark />
          <div style={{ flex: 1 }}>
            <Label dark>Streak</Label>
            <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
              <span style={{ fontFamily: serif, fontSize: 130, lineHeight: 1 }}>{Math.round(lin(f, [20, 60], [Math.max(1, streak - 2), streak]))}</span>
              <span style={{ fontSize: 34, color: C.dMuted }}>{streak === 1 ? "day" : "days"} in a row</span>
            </div>
          </div>
        </div>
        <Week filled={streak} at={56} />
        {trend && (
          <div style={{ marginTop: 30 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Label dark>Score trend</Label>
              <span style={{ display: "flex", alignItems: "center", gap: 8, color: "#7FC79B", fontSize: 30, fontWeight: 600, opacity: draw }}>
                <TrendingUp size={30} /> +24
              </span>
            </div>
            <svg width={cw} height={ch + 20} style={{ marginTop: 18, overflow: "visible" }}>
              <path d={path} fill="none" stroke={C.ember} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1200} strokeDashoffset={1200 * (1 - draw)} />
              {draw > 0.98 && <circle cx={cw} cy={ch - ((82 - lo) / (hi - lo)) * ch} r={11} fill={C.sun} stroke={C.ember} strokeWidth={4} />}
            </svg>
          </div>
        )}
      </FloatCard>
      {extra}
      <div style={{ position: "absolute", left: 90, top: trend ? 1240 : 1060 }}>
        <BoluSays at={trend ? 170 : 150} mood={mood} text={line} dark size={140} />
      </div>
    </AbsoluteFill>
  );
};

const UnlockToast: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const p = sp(f, at, { damping: 18, stiffness: 120 });
  return (
    <div style={{ position: "absolute", top: 880, left: 90, right: 90, display: "flex", alignItems: "center", gap: 22, padding: "26px 34px", borderRadius: 40, background: C.paper, color: C.ink, fontFamily: sans, translate: `0px ${(1 - p) * 120}px`, opacity: p, boxShadow: "0 40px 80px -30px rgba(0,0,0,0.7)" }}>
      <div style={{ width: 78, height: 78, borderRadius: 39, background: C.ember, display: "flex", alignItems: "center", justifyContent: "center" }}>{f < at + 18 ? <Lock size={38} color={C.ink} /> : <Unlock size={38} color={C.ink} />}</div>
      <div>
        <div style={{ fontSize: 40, fontWeight: 600 }}>Medium level unlocked</div>
        <div style={{ fontSize: 30, color: C.muted }}>Explain, compare, convince</div>
      </div>
    </div>
  );
};

export const StreakStory: React.FC = () => (
  <AbsoluteFill style={{ background: C.dBg }}>
    <Beat from={0} to={D1} fade={12}>
      <AbsoluteFill>
        <ReelBg dark />
        <Caption lines={["Confidence", "ek din me", "nahi aata."]} start={4} size={120} dark italicLast top={640} />
      </AbsoluteFill>
    </Beat>
    <Beat from={D1} to={D3}>
      <Day day={1} score={58} streak={1} mood="wave" line="Warm-up done. Next one's better." />
    </Beat>
    <Beat from={D3} to={D7}>
      <Day day={3} score={67} streak={3} mood="idle" line="Look at you, coming back!" extra={<UnlockToast at={140} />} />
    </Beat>
    <Beat from={D7} to={END}>
      <Day day={7} score={82} streak={7} mood="happy" line="That one was really good." trend />
    </Beat>
    <Beat from={END} to={STREAK_TOTAL} fade={1}>
      <AbsoluteFill>
        <ReelBg dark />
        <EndCard start={0} dark line="See you tomorrow. Keep the spark." />
      </AbsoluteFill>
    </Beat>
    <ReelAudio music="reel-streak.wav" sfx={sfx} total={STREAK_TOTAL} />
  </AbsoluteFill>
);
