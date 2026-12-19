import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { Lock, TrendingUp, Award, Unlock } from "lucide-react";
import { C, sans, serif, serifItalic } from "../brand";
import { Ambient } from "../components/Chrome";
import { Bolu } from "../components/Bolu";
import { Words } from "../components/Text";
import { ease, lin, pop, sp } from "../lib/anim";

export const PROGRESS_CUES = { cards: [40, 56, 72, 88], days: [110, 118, 126, 134, 142, 150, 158], unlock: 300, privacy: 390 };

const TREND = [58, 61, 60, 66, 64, 70, 73, 71, 77, 82];

const Card: React.FC<{ at: number; x: number; y: number; w: number; h: number; children: React.ReactNode; depth?: number }> = ({ at, x, y, w, h, children, depth = 1 }) => {
  const f = useCurrentFrame();
  const p = sp(f, at, { damping: 22, stiffness: 90 });
  const drift = Math.sin((f + at * 3) / 55) * 6 * depth;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        background: C.dCard,
        border: `1px solid ${C.dLine}`,
        borderRadius: 28,
        padding: 30,
        fontFamily: sans,
        color: C.dFg,
        opacity: Math.min(1, p * 1.5),
        transform: `perspective(2000px) translateY(${(1 - p) * 140 + drift}px) rotateX(${(1 - p) * 22}deg) scale(${0.92 + p * 0.08})`,
        boxShadow: "0 40px 80px -30px rgba(0,0,0,0.65)",
      }}
    >
      {children}
    </div>
  );
};

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontSize: 19, fontWeight: 600, letterSpacing: "0.08em", color: C.dMuted, textTransform: "uppercase" }}>{children}</div>
);

export const Progress: React.FC = () => {
  const f = useCurrentFrame();
  const P = PROGRESS_CUES;
  const reveal = sp(f, 0, { damping: 200, stiffness: 55 });
  const cam = ease(f, [0, 480], [1.06, 1], Easing.bezier(0.33, 0, 0.2, 1));
  const streak = Math.round(lin(f, [P.cards[0] + 10, P.cards[0] + 70], [1, 7]));
  const draw = ease(f, [P.cards[2] + 10, P.cards[2] + 120], [0, 1], Easing.bezier(0.45, 0, 0.2, 1));
  const toast = sp(f, P.unlock, { damping: 18, stiffness: 120 });
  const toastOut = sp(f, P.unlock + 130, { damping: 200, stiffness: 120 });
  const priv = sp(f, P.privacy, { damping: 200, stiffness: 100 });

  // Trend chart geometry.
  const cw = 760, ch = 230, lo = 55, hi = 85;
  const pts = TREND.map((v, i) => [(i / (TREND.length - 1)) * cw, ch - ((v - lo) / (hi - lo)) * ch] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const len = 1100;
  const lastShown = Math.min(TREND.length - 1, Math.floor(draw * (TREND.length - 1) + 0.0001));

  return (
    <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${(1 - reveal) * 100}%)` }}>
      <Ambient dark intensity={1.1} />
      <AbsoluteFill style={{ scale: `${cam}` }}>
        <div style={{ position: "absolute", left: 120, top: 110 }}>
          <Words text="Watch yourself" start={8} gap={7} style={{ fontFamily: serif, fontSize: 104, color: C.dFg, lineHeight: 1, letterSpacing: "-0.02em" }} />
          <Words text="get better." start={22} gap={7} style={{ fontFamily: serifItalic, fontSize: 104, color: C.dEmber, lineHeight: 1.05 }} />
        </div>

        {/* Streak */}
        <Card at={P.cards[0]} x={120} y={420} w={480} h={250}>
          <Label>Streak</Label>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 18 }}>
            <Bolu size={86} mood="happy" />
            <div>
              <div style={{ fontFamily: serif, fontSize: 104, lineHeight: 0.9 }}>{streak}</div>
              <div style={{ fontSize: 24, color: C.dMuted }}>days in a row</div>
            </div>
          </div>
        </Card>

        {/* This week */}
        <Card at={P.cards[1]} x={120} y={700} w={480} h={260}>
          <Label>This week</Label>
          <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
            {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => {
              const on = pop(f, P.days[i]);
              return (
                <div key={i} style={{ flex: 1, textAlign: "center" }}>
                  <div style={{ aspectRatio: "1", borderRadius: 14, background: C.dCard2, position: "relative", overflow: "hidden" }}>
                    <div style={{ position: "absolute", inset: 0, borderRadius: 14, background: C.ember, scale: `${Math.max(0, on)}` }} />
                  </div>
                  <div style={{ fontSize: 18, color: C.dMuted, marginTop: 10 }}>{day}</div>
                </div>
              );
            })}
          </div>
          <div style={{ fontSize: 22, color: C.dMuted, marginTop: 18 }}>
            <span style={{ color: C.dFg, fontWeight: 600 }}>{Math.max(0, P.days.filter((d0) => f >= d0).length)}</span> answers this week
          </div>
        </Card>

        {/* Score trend */}
        <Card at={P.cards[2]} x={640} y={420} w={860} h={540} depth={0.6}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Label>Score trend</Label>
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#7FC79B", fontSize: 22, fontWeight: 600, opacity: draw }}>
              <TrendingUp size={22} /> +24 in 10 answers
            </div>
          </div>
          <svg width={cw + 20} height={ch + 70} style={{ marginTop: 50, overflow: "visible" }}>
            {[60, 70, 80].map((v) => {
              const y = ch - ((v - lo) / (hi - lo)) * ch;
              return (
                <g key={v}>
                  <line x1={0} x2={cw} y1={y} y2={y} stroke={C.dLine} strokeDasharray="4 8" />
                  <text x={cw + 14} y={y + 6} fill={C.dMuted} fontSize={17} fontFamily={sans}>
                    {v}
                  </text>
                </g>
              );
            })}
            <path d={`${d} L${cw} ${ch} L0 ${ch} Z`} fill="url(#g)" opacity={lin(f, [P.cards[2] + 90, P.cards[2] + 140], [0, 1])} />
            <defs>
              <linearGradient id="g" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={C.ember} stopOpacity={0.35} />
                <stop offset="100%" stopColor={C.ember} stopOpacity={0} />
              </linearGradient>
            </defs>
            <path d={d} fill="none" stroke={C.ember} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
            {pts.map(([x, y], i) =>
              i <= lastShown && draw > 0 ? <circle key={i} cx={x} cy={y} r={i === TREND.length - 1 ? 10 : 6} fill={i === TREND.length - 1 ? C.sun : C.dCard} stroke={C.ember} strokeWidth={3} /> : null,
            )}
          </svg>
        </Card>

        {/* Skills */}
        <Card at={P.cards[3]} x={1540} y={420} w={300} h={540} depth={1.2}>
          <Label>Last 5 vs before</Label>
          {[
            ["Clarity", "+12"],
            ["Fillers", "−5"],
            ["Grammar", "+6"],
            ["Pace", "138 wpm"],
          ].map(([k, v], i) => {
            const p = sp(f, P.cards[3] + 20 + i * 10);
            return (
              <div key={k} style={{ marginTop: i ? 26 : 30, opacity: p, translate: `${(1 - p) * 30}px 0px` }}>
                <div style={{ fontSize: 21, color: C.dMuted }}>{k}</div>
                <div style={{ fontFamily: serif, fontSize: 56, lineHeight: 1.05, color: i === 3 ? C.dFg : "#7FC79B" }}>{v}</div>
              </div>
            );
          })}
        </Card>

        {/* Level unlocked toast */}
        <div
          style={{
            position: "absolute",
            right: 80,
            top: 120,
            display: "flex",
            alignItems: "center",
            gap: 18,
            padding: "20px 30px 20px 22px",
            borderRadius: 999,
            background: C.paper,
            color: C.ink,
            fontFamily: sans,
            fontSize: 26,
            fontWeight: 600,
            boxShadow: "0 30px 60px -20px rgba(0,0,0,0.6)",
            translate: `0px ${(1 - toast) * -200 - toastOut * 30}px`,
            opacity: toast * (1 - toastOut),
          }}
        >
          <div style={{ width: 52, height: 52, borderRadius: 26, background: C.ember, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {f < P.unlock + 18 ? <Lock size={26} color={C.ink} /> : <Unlock size={26} color={C.ink} />}
          </div>
          <div>
            Medium level unlocked
            <div style={{ fontSize: 19, fontWeight: 500, color: C.muted }}>Explain, compare, convince</div>
          </div>
        </div>

        {/* Milestone */}
        <div
          style={{
            position: "absolute",
            right: 90,
            top: 270,
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 22px",
            borderRadius: 999,
            background: C.dCard2,
            border: `1px solid ${C.dLine}`,
            color: C.sun,
            fontFamily: sans,
            fontSize: 22,
            fontWeight: 600,
            scale: `${pop(f, P.unlock + 40)}`,
            opacity: 1 - toastOut,
          }}
        >
          <Award size={24} /> Milestone: 10 answers
        </div>

        {/* Privacy line */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center", opacity: priv, translate: `0px ${(1 - priv) * 20}px` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: sans, fontSize: 26, color: C.dMuted }}>
            <Lock size={22} /> Your recordings are never kept. Only your text and scores.
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
