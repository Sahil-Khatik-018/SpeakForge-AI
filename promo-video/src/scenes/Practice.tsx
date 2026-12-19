import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { C, sans, serif } from "../brand";
import { Ambient, BrowserFrame, ClickRipple, Cursor } from "../components/Chrome";
import { Bar, Bubble, Chip, ReviewBar, ScoreRing, Sidebar, SIDEBAR_W, Studio } from "../components/AppUI";
import { Bolu } from "../components/Bolu";
import { Words } from "../components/Text";
import { ease, lin, pop, sp } from "../lib/anim";

// Local cue frames (scene starts at T.practice.from). Exported so sound lines up exactly.
export const PRACTICE_CUES = {
  windowIn: 14,
  clickRecord: 132,
  recStart: 138,
  clickStop: 296,
  clickFeedback: 356,
  result: 420,
  scoreLands: 488,
  bars: [446, 456, 466, 476],
  bubble: 506,
};

const WIN = { x: 180, y: 214, w: 1560, h: 820 };
const MAIN_X = SIDEBAR_W + 44;
const MAIN_W = WIN.w - SIDEBAR_W - 88;
const MIC = { x: MAIN_X + MAIN_W / 2, y: 56 + 254 + 366 - 54 - 56 };
const FEEDBACK = { x: MAIN_X + MAIN_W / 2 + 205, y: 56 + 644 + 33 };

export const Practice: React.FC = () => {
  const f = useCurrentFrame();
  const P = PRACTICE_CUES;

  // Paper circle reveal over the brand scene.
  const reveal = sp(f, 0, { damping: 200, stiffness: 60 });
  const win = sp(f, P.windowIn, { damping: 24, stiffness: 70 });

  // App state machine.
  const state = f < P.recStart ? "ready" : f < P.clickStop + 4 ? "recording" : f < P.clickFeedback + 4 ? "review" : "coaching";
  const seconds = lin(f, [P.recStart, P.clickStop], [0, 46]);
  const showResult = sp(f, P.result, { damping: 200, stiffness: 90 });

  // Camera: push in on the mic while recording, pull back for the result.
  const zoomIn = sp(f, 112, { damping: 200, stiffness: 50 });
  const zoomOut = sp(f, 290, { damping: 200, stiffness: 55 });
  const cam = zoomIn * (1 - zoomOut);
  const camScale = 1 + cam * 0.5 + showResult * 0.03;
  const micScreen = { x: WIN.x + MIC.x, y: WIN.y + MIC.y };

  // Cursor path (window coordinates).
  const toMic = ease(f, [70, 126], [0, 1], Easing.bezier(0.45, 0, 0.2, 1));
  const toFb = ease(f, [304, 350], [0, 1], Easing.bezier(0.45, 0, 0.2, 1));
  let cx = 1380 + (MIC.x - 1380) * toMic;
  let cy = 760 + (MIC.y - 760) * toMic;
  cx = cx + (FEEDBACK.x - MIC.x) * toFb;
  cy = cy + (FEEDBACK.y - MIC.y) * toFb;
  const press = (at: number) => Math.max(0, 1 - Math.abs(f - at - 3) / 4);
  const cursorOpacity = lin(f, [66, 76], [0, 1]) * (1 - lin(f, [P.result, P.result + 12], [0, 1]));

  const review = sp(f, P.clickStop + 6, { damping: 200, stiffness: 140 });
  const headlineSwap = sp(f, P.result - 10, { damping: 200, stiffness: 120 });

  return (
    <AbsoluteFill style={{ clipPath: `circle(${reveal * 130}% at 50% 50%)` }}>
      <Ambient intensity={0.9} />

      {/* Headlines */}
      <div style={{ position: "absolute", top: 62, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: (1 - headlineSwap) * (1 - Math.min(1, cam * 3)), filter: `blur(${headlineSwap * 8 + cam * 6}px)` }}>
        <Words text="Answer out loud." start={10} gap={7} style={{ fontFamily: serif, fontSize: 96, color: C.ink, letterSpacing: "-0.02em", lineHeight: 1 }} />
      </div>
      <div style={{ position: "absolute", top: 62, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Words text="Get coached in seconds." start={P.result - 4} gap={6} style={{ fontFamily: serif, fontSize: 96, color: C.ink, letterSpacing: "-0.02em", lineHeight: 1 }} wordStyle={(i) => (i === 3 ? { color: C.ember } : {})} />
      </div>

      {/* Camera layer */}
      <AbsoluteFill
        style={{
          transformOrigin: `${micScreen.x}px ${micScreen.y}px`,
          scale: `${camScale}`,
          translate: `${cam * (960 - micScreen.x) * 0.8}px ${cam * (600 - micScreen.y) * 0.8}px`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: WIN.x,
            top: WIN.y,
            transform: `perspective(2400px) rotateX(${(1 - win) * 26}deg) translateY(${(1 - win) * 420}px) scale(${0.86 + win * 0.14})`,
            transformOrigin: "50% 100%",
            opacity: Math.min(1, win * 2),
          }}
        >
          <BrowserFrame width={WIN.w} height={WIN.h} title="SpeakForge · Practice">
            <Sidebar active="Practice" />
            {/* Practice view */}
            <div style={{ position: "absolute", left: MAIN_X, top: 0, width: MAIN_W, bottom: 0, opacity: 1 - showResult, translate: `0px ${-showResult * 30}px` }}>
              <div style={{ position: "absolute", top: 70, left: 0, right: 0, height: 160, background: C.surface, border: `1px solid ${C.line}`, borderRadius: 24, padding: "26px 32px" }}>
                <div style={{ display: "flex", gap: 10 }}>
                  <Chip tone="ember">Easy · Warm-up</Chip>
                  <Chip>Today&apos;s question</Chip>
                </div>
                <div style={{ fontFamily: serif, fontSize: 56, color: C.ink, marginTop: 14, lineHeight: 1 }}>Tell me about yourself.</div>
              </div>
              <div style={{ position: "absolute", top: 254, left: 0, right: 0, height: 366 }}>
                <Studio state={state} seconds={seconds} pressMic={press(P.clickRecord) + press(P.clickStop)} />
              </div>
              <div style={{ position: "absolute", top: 644, left: 0, right: 0 }}>
                <ReviewBar p={state === "coaching" ? 1 - sp(f, P.clickFeedback + 6) * 0.6 : review} press={press(P.clickFeedback)} />
              </div>
            </div>

            {/* Result view */}
            <ResultView f={f} p={showResult} />

            <ClickRipple x={MIC.x} y={MIC.y - 56} at={P.clickRecord + 3} />
            <ClickRipple x={MIC.x} y={MIC.y - 56} at={P.clickStop + 3} />
            <ClickRipple x={FEEDBACK.x} y={FEEDBACK.y - 56} at={P.clickFeedback + 3} />
            <Cursor x={cx - 6} y={cy - 56 - 4} press={press(P.clickRecord) + press(P.clickStop) + press(P.clickFeedback)} opacity={cursorOpacity} />
          </BrowserFrame>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ResultView: React.FC<{ f: number; p: number }> = ({ f, p }) => {
  const P = PRACTICE_CUES;
  const score = 82 * ease(f, [P.result + 10, P.scoreLands], [0, 1], Easing.bezier(0.22, 1, 0.36, 1));
  const scores: [string, number][] = [
    ["Clarity", 86],
    ["Grammar", 80],
    ["Vocabulary", 78],
    ["Fluency", 84],
  ];
  const bub = pop(f, P.bubble);
  return (
    <div style={{ position: "absolute", left: MAIN_X, top: 34, width: MAIN_W, bottom: 34, opacity: p, translate: `0px ${(1 - p) * 50}px`, display: "flex", gap: 24, fontFamily: sans }}>
      <div style={{ width: 430, background: C.surface, border: `1px solid ${C.line}`, borderRadius: 28, padding: 34, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Chip tone="sage" style={{ alignSelf: "flex-start" }}>
          Strong answer
        </Chip>
        <div style={{ marginTop: 26 }}>
          <ScoreRing value={score} size={300} />
        </div>
        <div style={{ marginTop: "auto", display: "flex", alignItems: "flex-end", gap: 14, alignSelf: "stretch" }}>
          <div style={{ scale: `${bub}`, transformOrigin: "50% 100%" }}>
            <Bolu size={74} mood="happy" />
          </div>
          <Bubble style={{ scale: `${bub}`, transformOrigin: "0% 100%", flex: 1 }}>That one was really good.</Bubble>
        </div>
      </div>
      <div style={{ flex: 1, background: C.surface, border: `1px solid ${C.line}`, borderRadius: 28, padding: "34px 40px", display: "flex", flexDirection: "column", gap: 30 }}>
        <div style={{ fontFamily: serif, fontSize: 46, color: C.ink, lineHeight: 1 }}>Breakdown</div>
        {scores.map(([k, v], i) => (
          <Bar key={k} label={k} value={v} p={sp(f, P.bars[i], { damping: 200, stiffness: 70 })} />
        ))}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 4, opacity: sp(f, 490), translate: `0px ${(1 - sp(f, 490)) * 16}px` }}>
          <Chip tone="ember">“basically” ×2</Chip>
          <Chip tone="ember">“umm” ×1</Chip>
          <Chip>138 words / min</Chip>
        </div>
      </div>
    </div>
  );
};
