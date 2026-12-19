import React from "react";
import { Mic, Home, LineChart, LifeBuoy, ArrowRight } from "lucide-react";
import { Easing, useCurrentFrame } from "remotion";
import { C, MASCOT_NAME, sans, serif } from "../brand";
import { Bolu, Mood } from "../components/Bolu";
import { ease, lin, noise, pop, sp } from "../lib/anim";

// The SpeakForge mobile layout inside an iPhone-style frame.
// Designed in 390 x 844 phone points, scaled up to the reel.
const PW = 390;
const PH = 844;

export const PhoneFrame: React.FC<{ scale: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ scale, children, style }) => (
  <div style={{ width: (PW + 24) * scale, height: (PH + 24) * scale, ...style }}>
    <div
      style={{
        width: PW + 24,
        height: PH + 24,
        scale: `${scale}`,
        transformOrigin: "0 0",
        borderRadius: 64,
        background: "#0E0C0A",
        padding: 12,
        boxShadow: "0 0 0 2px #3a332b, 0 60px 120px -30px rgba(22,19,15,0.55)",
      }}
    >
      <div style={{ position: "relative", width: PW, height: PH, borderRadius: 52, overflow: "hidden", background: C.paper }}>
        {children}
        <div style={{ position: "absolute", top: 11, left: "50%", marginLeft: -62, width: 124, height: 36, borderRadius: 18, background: "#0E0C0A" }} />
      </div>
    </div>
  </div>
);

const StatusBar: React.FC = () => (
  <div style={{ height: 54, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 34px 0", fontFamily: sans, fontWeight: 600, fontSize: 16, color: C.ink }}>
    <span>9:41</span>
    <span style={{ display: "flex", gap: 5, alignItems: "center" }}>
      <span style={{ width: 18, height: 10, borderRadius: 2, background: C.ink, opacity: 0.85 }} />
      <span style={{ width: 24, height: 12, borderRadius: 3, border: `1.5px solid ${C.ink}`, display: "inline-flex", padding: 1.5 }}>
        <span style={{ flex: 1, background: C.ink, borderRadius: 1 }} />
      </span>
    </span>
  </div>
);

const TopBar: React.FC = () => (
  <div style={{ height: 50, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 20px", fontFamily: sans }}>
    <div style={{ fontWeight: 600, fontSize: 21, letterSpacing: "-0.045em", color: C.ink, display: "flex", alignItems: "baseline" }}>
      Speak
      <span style={{ display: "inline-block", width: "0.15em", height: "0.74em", margin: "0 0.14em 0 0.1em", background: C.ember, transform: "skewX(-22deg)", borderRadius: 2 }} />
      Forge
    </div>
    <div style={{ width: 32, height: 32, borderRadius: 16, background: C.sageSoft, color: C.sage, fontWeight: 600, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center" }}>A</div>
  </div>
);

const BottomNav: React.FC = () => (
  <div style={{ position: "absolute", left: 14, right: 14, bottom: 26, height: 64, borderRadius: 22, background: C.ink, display: "flex", alignItems: "center", justifyContent: "space-around", fontFamily: sans }}>
    {[
      { I: Home, k: "Home" },
      { I: Mic, k: "Practice" },
      { I: LineChart, k: "Progress" },
      { I: LifeBuoy, k: "Help" },
    ].map(({ I, k }) => (
      <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, color: k === "Practice" ? C.ember : C.dMuted, fontSize: 11, fontWeight: 500 }}>
        <I size={20} />
        {k}
      </div>
    ))}
  </div>
);

export type PhoneState = "ready" | "recording" | "review" | "coaching" | "result";

/** Practice → result flow on the phone. Frames are local to wherever this is mounted. */
export const PhonePractice: React.FC<{ cues: { tap: number; stop: number; send: number; result: number; score: number } }> = ({ cues }) => {
  const f = useCurrentFrame();
  const state: PhoneState = f < cues.tap + 6 ? "ready" : f < cues.stop + 4 ? "recording" : f < cues.send + 4 ? "review" : f < cues.result ? "coaching" : "result";
  const live = state === "recording";
  const secs = Math.floor(lin(f, [cues.tap, cues.stop], [0, 44]));
  const res = sp(f, cues.result, { damping: 200, stiffness: 100 });
  const score = 82 * ease(f, [cues.result + 6, cues.score], [0, 1], Easing.bezier(0.22, 1, 0.36, 1));
  const press = (at: number) => Math.max(0, 1 - Math.abs(f - at - 3) / 4);
  const mood: Mood = live ? "listening" : state === "coaching" ? "thinking" : "idle";
  const status = live ? `${MASCOT_NAME} is listening…` : state === "review" ? "Nice. Send it?" : state === "coaching" ? "Coaching your answer…" : "Ready when you are";

  return (
    <>
      <StatusBar />
      <TopBar />
      {/* Practice view */}
      <div style={{ position: "absolute", top: 110, left: 16, right: 16, opacity: 1 - res, translate: `0px ${-res * 30}px`, fontFamily: sans }}>
        <div style={{ background: C.surface, border: `1px solid ${C.line}`, borderRadius: 22, padding: "16px 18px" }}>
          <span style={{ display: "inline-block", padding: "4px 10px", borderRadius: 999, background: C.emberSoft, color: C.emberDeep, fontSize: 12, fontWeight: 600 }}>Easy · Warm-up</span>
          <div style={{ fontFamily: serif, fontSize: 31, lineHeight: 1.05, color: C.ink, marginTop: 8 }}>Tell me about yourself.</div>
        </div>
        <div style={{ position: "relative", marginTop: 12, height: 330, borderRadius: 26, background: C.ink, overflow: "hidden", color: C.dFg }}>
          <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 100%, rgba(232,85,42,${live ? 0.3 : 0.12}) 0%, transparent 60%)` }} />
          <div style={{ position: "absolute", left: 16, top: 16, display: "flex", alignItems: "center", gap: 8 }}>
            <Bolu size={30} mood={mood} />
            <span style={{ fontSize: 15, color: C.dMuted }}>{status}</span>
          </div>
          <div style={{ position: "absolute", right: 16, top: 22, fontSize: 15, fontVariantNumeric: "tabular-nums", color: live ? C.dFg : C.dMuted }}>
            0:{String(secs).padStart(2, "0")}
          </div>
          <div style={{ position: "absolute", left: 18, right: 18, top: 78, height: 110, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
            {Array.from({ length: 30 }).map((_, i) => {
              const center = 1 - Math.abs(i - 15) / 15;
              const amp = live ? 0.15 + 0.85 * noise(f / 5 + i * 0.6, i) * (0.35 + center * 0.65) : state === "ready" ? 0.06 : 0.12 + 0.5 * noise(i * 0.9, 3) * center;
              return <div key={i} style={{ width: 6, height: Math.max(5, amp * 110), borderRadius: 3, background: live ? (i % 7 === 3 ? C.sun : C.ember) : state === "ready" ? C.dLine : C.dMuted }} />;
            })}
          </div>
          <div style={{ position: "absolute", left: "50%", bottom: 34, marginLeft: -40, width: 80, height: 80 }}>
            {live &&
              [0, 1].map((k) => {
                const p = ((f + k * 30) % 60) / 60;
                return <div key={k} style={{ position: "absolute", inset: 0, borderRadius: 40, border: `2.5px solid ${C.ember}`, scale: `${1 + p * 0.8}`, opacity: 1 - p }} />;
              })}
            <div style={{ position: "absolute", inset: 0, borderRadius: 40, background: live ? C.paper : C.ember, display: "flex", alignItems: "center", justifyContent: "center", scale: `${1 - (press(cues.tap) + press(cues.stop)) * 0.1}`, boxShadow: `0 12px 30px -8px ${C.ember}` }}>
              {live ? <div style={{ width: 24, height: 24, borderRadius: 6, background: C.ember }} /> : <Mic size={34} color={C.ink} strokeWidth={2.2} />}
            </div>
          </div>
        </div>
        <div style={{ marginTop: 14, display: "flex", justifyContent: "center", opacity: state === "review" || state === "coaching" ? sp(f, cues.stop + 6) : 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "14px 26px", borderRadius: 999, background: C.ember, color: C.ink, fontWeight: 600, fontSize: 17, scale: `${1 - press(cues.send) * 0.08}` }}>
            Get feedback <ArrowRight size={18} strokeWidth={2.6} />
          </div>
        </div>
      </div>

      {/* Result view */}
      <div style={{ position: "absolute", top: 110, left: 16, right: 16, opacity: res, translate: `0px ${(1 - res) * 40}px`, fontFamily: sans }}>
        <div style={{ background: C.surface, border: `1px solid ${C.line}`, borderRadius: 24, padding: 18, display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ position: "relative", width: 120, height: 120 }}>
            <svg viewBox="0 0 100 100" width={120} height={120} style={{ rotate: "-90deg" }}>
              <circle cx="50" cy="50" r="42" fill="none" stroke={C.paperDeep} strokeWidth="9" />
              <circle cx="50" cy="50" r="42" fill="none" stroke={C.ember} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(2 * Math.PI * 42 * score) / 100} 999`} />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: serif, fontSize: 48, color: C.ink }}>{Math.round(score)}</div>
          </div>
          <div>
            <span style={{ display: "inline-block", padding: "4px 10px", borderRadius: 999, background: C.sageSoft, color: C.sage, fontSize: 13, fontWeight: 600 }}>Strong answer</span>
            <div style={{ fontSize: 15, color: C.muted, marginTop: 8, lineHeight: 1.3 }}>
              “basically” ×2 · “umm” ×1
              <br />
              138 words / min
            </div>
          </div>
        </div>
        <div style={{ background: C.surface, border: `1px solid ${C.line}`, borderRadius: 24, padding: "18px 20px", marginTop: 12, display: "flex", flexDirection: "column", gap: 14 }}>
          {[
            ["Clarity", 86],
            ["Grammar", 80],
            ["Vocabulary", 78],
            ["Fluency", 84],
          ].map(([k, v], i) => {
            const p = sp(f, cues.result + 18 + i * 8, { damping: 200, stiffness: 80 });
            return (
              <div key={k}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: C.muted, marginBottom: 6 }}>
                  <span>{k}</span>
                  <span style={{ color: C.ink, fontWeight: 600 }}>{Math.round((v as number) * p)}</span>
                </div>
                <div style={{ height: 8, borderRadius: 4, background: C.paperDeep }}>
                  <div style={{ height: "100%", width: `${(v as number) * p}%`, borderRadius: 4, background: (v as number) >= 85 ? C.sage : C.ember }} />
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, marginTop: 14, scale: `${Math.max(0, pop(f, cues.score + 10))}`, transformOrigin: "0% 100%" }}>
          <Bolu size={44} mood="happy" />
          <div style={{ background: C.ink, color: C.dFg, padding: "10px 14px", borderRadius: "16px 16px 16px 4px", fontSize: 15, fontWeight: 500, marginBottom: 14 }}>That one was really good.</div>
        </div>
      </div>
      <BottomNav />
    </>
  );
};

export const PHONE_SIZE = { w: PW + 24, h: PH + 24 };
