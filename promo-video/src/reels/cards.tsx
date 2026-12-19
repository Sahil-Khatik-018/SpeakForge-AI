import React from "react";
import { useCurrentFrame } from "remotion";
import { Sparkles, Check, X } from "lucide-react";
import { C, sans, serif } from "../brand";
import { lin, sp } from "../lib/anim";
import { FloatCard, Label } from "./kit";

/** Dark "Say it better" card with a progress underline. */
export const BetterCard: React.FC<{ at: number; top: number; text: string; title?: string }> = ({ at, top, text, title = "Say it better" }) => {
  const f = useCurrentFrame();
  return (
    <FloatCard at={at} top={top} dark style={{ background: C.ink, border: "none" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 26, fontWeight: 600, color: C.sun, letterSpacing: "0.08em", textTransform: "uppercase" }}>
        <Sparkles size={28} color={C.sun} /> {title}
      </div>
      <div style={{ fontSize: 42, lineHeight: 1.4, marginTop: 18, color: C.dFg }}>{text}</div>
      <div style={{ height: 5, marginTop: 24, borderRadius: 3, background: C.dLine, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${lin(f, [at + 16, at + 100], [0, 100])}%`, background: C.ember }} />
      </div>
    </FloatCard>
  );
};

/** Checklist of coaching notes, revealed one by one. */
export const NotesCard: React.FC<{ at: number; top: number; title: string; items: string[]; dark?: boolean; gap?: number }> = ({ at, top, title, items, dark, gap = 14 }) => {
  const f = useCurrentFrame();
  return (
    <FloatCard at={at} top={top} dark={dark}>
      <Label dark={dark}>{title}</Label>
      <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: 24 }}>
        {items.map((t, i) => {
          const p = sp(f, at + 16 + i * gap, { damping: 200, stiffness: 120 });
          return (
            <div key={t} style={{ display: "flex", gap: 18, alignItems: "flex-start", opacity: p, translate: `${(1 - p) * 40}px 0px` }}>
              <div style={{ width: 46, height: 46, borderRadius: 23, background: C.ember, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 }}>
                <span style={{ fontFamily: sans, fontWeight: 700, fontSize: 24, color: C.ink }}>{i + 1}</span>
              </div>
              <div style={{ fontFamily: sans, fontSize: 40, lineHeight: 1.3, color: dark ? C.dFg : C.ink }}>{t}</div>
            </div>
          );
        })}
      </div>
    </FloatCard>
  );
};

/** "Galti" (wrong) vs "Better" row. */
export const WrongRight: React.FC<{ at: number; wrong: string; right: string; dark?: boolean }> = ({ at, wrong, right, dark }) => {
  const f = useCurrentFrame();
  const a = sp(f, at, { damping: 200, stiffness: 110 });
  const b = sp(f, at + 40, { damping: 200, stiffness: 110 });
  const strike = lin(f, [at + 22, at + 34], [0, 1]);
  const row = (p: number, icon: React.ReactNode, label: string, text: React.ReactNode, bg: string) => (
    <div style={{ display: "flex", gap: 20, alignItems: "flex-start", opacity: p, translate: `0px ${(1 - p) * 30}px`, background: bg, borderRadius: 30, padding: "26px 30px" }}>
      <div style={{ flexShrink: 0, marginTop: 4 }}>{icon}</div>
      <div>
        <div style={{ fontFamily: sans, fontSize: 24, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: dark ? C.dMuted : C.muted }}>{label}</div>
        <div style={{ fontFamily: sans, fontSize: 42, lineHeight: 1.3, marginTop: 6, color: dark ? C.dFg : C.ink }}>{text}</div>
      </div>
    </div>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {row(
        a,
        <X size={44} color={C.emberDeep} strokeWidth={3} />,
        "Galti",
        <span style={{ position: "relative", opacity: 1 - strike * 0.4 }}>
          {wrong}
          <span style={{ position: "absolute", left: 0, right: 0, top: "55%", height: 5, background: C.ember, borderRadius: 3, scale: `${strike} 1`, transformOrigin: "0% 50%" }} />
        </span>,
        dark ? "rgba(240,104,58,0.08)" : "rgba(232,85,42,0.07)",
      )}
      {row(b, <Check size={44} color={dark ? "#7FC79B" : C.sage} strokeWidth={3} />, "Better", right, dark ? "rgba(127,199,155,0.08)" : "rgba(47,93,80,0.08)")}
    </div>
  );
};

export const BigQuestion: React.FC<{ at: number; n: number; q: string; dark?: boolean }> = ({ at, n, q, dark }) => {
  const f = useCurrentFrame();
  const p = sp(f, at, { damping: 200, stiffness: 90 });
  return (
    <div style={{ opacity: p, translate: `0px ${(1 - p) * 40}px`, filter: `blur(${(1 - p) * 8}px)` }}>
      <div style={{ fontFamily: sans, fontSize: 30, fontWeight: 600, color: dark ? C.dEmber : C.ember, letterSpacing: "0.1em" }}>SAWAAL {n} / 3</div>
      <div style={{ fontFamily: serif, fontSize: 104, lineHeight: 1.02, letterSpacing: "-0.02em", color: dark ? C.dFg : C.ink, marginTop: 14 }}>{q}</div>
    </div>
  );
};
