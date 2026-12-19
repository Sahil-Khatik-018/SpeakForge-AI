import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, serif } from "../brand";
import { Chip } from "../components/AppUI";
import { pop } from "../lib/anim";
import { NotesCard } from "./cards";
import { Beat, BoluSays, Caption, EndCard, FloatCard, Label, ReelAudio, ReelBg, Sfx, Tag, Transcript } from "./kit";

// "How many times do you say basically?": a live transcript with a filler counter.
export const FILLER_TOTAL = 1200;
const LIVE = 150, SUM = 640, FIX = 860, END = 1040;

const PARTS: { t: string; filler?: number }[] = [
  { t: "So" }, { t: "umm,", filler: 0 }, { t: "my final-year project was" }, { t: "basically", filler: 1 },
  { t: "an app for" }, { t: "like,", filler: 2 }, { t: "tracking attendance." }, { t: "And" }, { t: "basically", filler: 3 },
  { t: "teachers can" }, { t: "you know,", filler: 4 }, { t: "mark it in one tap." }, { t: "Umm,", filler: 5 },
  { t: "it's used by 300 students and" }, { t: "basically", filler: 6 }, { t: "it saves a lot of time." },
];
// Word-by-word timing (frames local to the live beat), like speech.
const REVEAL = PARTS.map((_, i) => 20 + i * 26);
const FILLER_TIMES = PARTS.map((p, i) => (p.filler !== undefined ? REVEAL[i] : -1)).filter((x) => x >= 0);

const sfx: Sfx[] = [
  { at: 4, src: "tick", vol: 0.5 },
  { at: 18, src: "tick", vol: 0.5 },
  { at: 32, src: "tick", vol: 0.5 },
  { at: 118, src: "riser", vol: 0.45 },
  { at: LIVE, src: "boom", vol: 0.55 },
  { at: LIVE + 6, src: "rec", vol: 0.4 },
  ...FILLER_TIMES.map((t) => ({ at: LIVE + t, src: "pop", vol: 0.42 })),
  { at: SUM - 6, src: "whoosh", vol: 0.5 },
  ...[0, 1, 2, 3].map((k) => ({ at: SUM + 40 + k * 7, src: "pop", vol: 0.3 })),
  { at: SUM + 90, src: "pop", vol: 0.35 },
  { at: FIX - 6, src: "whoosh", vol: 0.5 },
  ...[0, 1, 2].map((k) => ({ at: FIX + 46 + k * 16, src: "tick", vol: 0.45 })),
  { at: END - 4, src: "whoosh", vol: 0.45 },
  { at: END + 6, src: "shimmer", vol: 0.35 },
  { at: END + 70, src: "pop", vol: 0.35 },
];

const Counter: React.FC = () => {
  const f = useCurrentFrame();
  const n = FILLER_TIMES.filter((t) => f >= t).length;
  const last = [...FILLER_TIMES].reverse().find((t) => f >= t) ?? -100;
  const bump = Math.max(0, 1 - (f - last) / 14);
  return (
    <FloatCard at={6} top={330} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div>
        <Label>Filler words</Label>
        <div style={{ fontSize: 34, color: C.muted, marginTop: 10 }}>counted live</div>
      </div>
      <div style={{ fontFamily: serif, fontSize: 190, lineHeight: 0.9, color: n ? C.ember : C.ink, scale: `${1 + bump * 0.25}` }}>{n}</div>
    </FloatCard>
  );
};

export const FillerCount: React.FC = () => (
  <AbsoluteFill style={{ background: C.dBg }}>
    <Beat from={0} to={LIVE} fade={12}>
      <AbsoluteFill>
        <ReelBg dark />
        <Caption lines={["Ek minute me", "kitni baar “basically”", "bolte ho?"]} start={4} size={100} dark italicLast top={680} />
      </AbsoluteFill>
    </Beat>

    <Beat from={LIVE} to={SUM}>
      <AbsoluteFill>
        <ReelBg />
        <div style={{ position: "absolute", top: 220, width: "100%", textAlign: "center" }}>
          <Tag at={2}>
            <span style={{ width: 16, height: 16, borderRadius: 8, background: C.ember }} /> Live transcript
          </Tag>
        </div>
        <Counter />
        <FloatCard at={14} top={700}>
          <Label>Question: your final-year project</Label>
          <div style={{ height: 16 }} />
          <Transcript size={42} parts={PARTS} strikes={[]} reveal={REVEAL} />
        </FloatCard>
      </AbsoluteFill>
    </Beat>

    <Beat from={SUM} to={FIX}>
      <AbsoluteFill>
        <ReelBg />
        <Caption lines={["7 fillers.", "Sirf 40 seconds me."]} start={4} size={108} italicLast top={260} />
        <FloatCard at={30} top={620}>
          <Label>What SpeakForge caught</Label>
          <Caught />
        </FloatCard>
        <div style={{ position: "absolute", left: 90, top: 1000 }}>
          <BoluSays at={90} mood="thinking" text="Hmm, counting those “basically”s…" size={140} />
        </div>
      </AbsoluteFill>
    </Beat>

    <Beat from={FIX} to={END}>
      <AbsoluteFill>
        <ReelBg />
        <Caption lines={["Fix kaise karein?"]} start={4} size={108} top={260} />
        <NotesCard at={26} top={520} title="Bolu's tips" items={["Filler ki jagah 1 second ka pause lo.", "Pause confident lagta hai, “umm” nahi.", "120–150 words per minute ki speed rakho."]} gap={16} />
      </AbsoluteFill>
    </Beat>

    <Beat from={END} to={FILLER_TOTAL} fade={1}>
      <AbsoluteFill>
        <ReelBg />
        <EndCard start={0} line="Apne fillers khud dekho." />
      </AbsoluteFill>
    </Beat>
    <ReelAudio music="reel-fillers.wav" sfx={sfx} total={FILLER_TOTAL} />
  </AbsoluteFill>
);

const Caught: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 24 }}>
      {["“basically” ×3", "“umm” ×2", "“like” ×1", "“you know” ×1"].map((t, i) => (
        <span key={t} style={{ scale: `${Math.max(0, pop(f, 40 + i * 7))}`, display: "inline-block" }}>
          <Chip tone="ember" style={{ fontSize: 36, padding: "12px 26px" }}>
            {t}
          </Chip>
        </span>
      ))}
    </div>
  );
};
