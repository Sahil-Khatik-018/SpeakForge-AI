import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { C, sans } from "../brand";
import { Mood } from "../components/Bolu";
import { Words } from "../components/Text";
import { ease, pop } from "../lib/anim";
import { BetterCard, NotesCard } from "./cards";
import { Beat, BigRing, BoluSays, Caption, EndCard, FloatCard, Label, ReelAudio, ReelBg, Sfx, Tag, Transcript } from "./kit";

// "Same question, two attempts": shows the app's score, coaching notes and rewrite.
export const BEFORE_AFTER_TOTAL = 1320;
const A1 = 150, CO = 520, A2 = 820, END = 1140;

const sfx: Sfx[] = [
  { at: 4, src: "tick", vol: 0.5 },
  { at: 18, src: "tick", vol: 0.5 },
  { at: 60, src: "tick", vol: 0.4 },
  { at: 120, src: "riser", vol: 0.45 },
  { at: A1, src: "boom", vol: 0.6 },
  { at: A1 + 4, src: "pop", vol: 0.4 },
  { at: A1 + 20, src: "swish", vol: 0.35 },
  { at: A1 + 96, src: "tick", vol: 0.4 },
  { at: A1 + 150, src: "swish", vol: 0.35 },
  ...[0, 1, 2, 3].map((k) => ({ at: A1 + 190 + k * 6, src: "pop", vol: 0.28 })),
  { at: A1 + 236, src: "pop", vol: 0.35 },
  { at: CO - 6, src: "whoosh", vol: 0.5 },
  ...[0, 1, 2].map((k) => ({ at: CO + 46 + k * 16, src: "tick", vol: 0.45 })),
  { at: CO + 150, src: "swish", vol: 0.45 },
  { at: A2 - 6, src: "whoosh", vol: 0.5 },
  { at: A2 + 4, src: "pop", vol: 0.4 },
  { at: A2 + 20, src: "swish", vol: 0.35 },
  { at: A2 + 104, src: "ding", vol: 0.55 },
  { at: A2 + 112, src: "unlock", vol: 0.35 },
  { at: A2 + 236, src: "pop", vol: 0.35 },
  { at: END - 4, src: "whoosh", vol: 0.45 },
  { at: END + 6, src: "shimmer", vol: 0.35 },
  { at: END + 70, src: "pop", vol: 0.35 },
];

const SCORECARD = (props: { score: number; target: number; at: number; chip: string; chipTone: "ember" | "sage"; delta?: string; mood: Mood; line: string }) => <ScoreCard {...props} />;

const ScoreCard: React.FC<{ score: number; target: number; at: number; chip: string; chipTone: "ember" | "sage"; delta?: string; mood: Mood; line: string }> = ({ target, at, chip, chipTone, delta, mood, line }) => {
  const f = useCurrentFrame();
  const v = target * ease(f, [at + 10, at + 90], [0, 1], Easing.bezier(0.22, 1, 0.36, 1));
  return (
    <>
      <FloatCard at={at} top={360}>
        <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
          <BigRing value={v} size={260} color={chipTone === "sage" ? C.sage : C.ember} />
          <div>
            <span style={{ display: "inline-block", padding: "10px 22px", borderRadius: 999, background: chipTone === "sage" ? C.sageSoft : C.emberSoft, color: chipTone === "sage" ? C.sage : C.emberDeep, fontSize: 32, fontWeight: 600 }}>{chip}</span>
            <div style={{ fontSize: 34, color: C.muted, marginTop: 18 }}>Overall score</div>
            {delta && (
              <div style={{ marginTop: 12, fontSize: 64, fontWeight: 700, color: C.sage, letterSpacing: "-0.03em", scale: `${Math.max(0, pop(f, at + 108))}`, transformOrigin: "0% 50%" }}>{delta}</div>
            )}
          </div>
        </div>
      </FloatCard>
      <div style={{ position: "absolute", left: 90, top: 1240 }}>
        <BoluSays at={at + 236} mood={mood} text={line} size={140} />
      </div>
    </>
  );
};

export const BeforeAfter: React.FC = () => (
  <AbsoluteFill style={{ background: C.dBg }}>
    <Beat from={0} to={A1} fade={12}>
      <AbsoluteFill>
        <ReelBg dark />
        <Caption lines={["“Tell me about", "yourself”", "pe atak jaate ho?"]} start={4} size={104} dark italicLast top={600} />
        <div style={{ position: "absolute", top: 1060, left: 90, right: 90 }}>
          <Words text="Dekho 2 attempts me kya badla." start={60} gap={4} style={{ justifyContent: "center", fontFamily: sans, fontSize: 46, color: C.dMuted }} />
        </div>
      </AbsoluteFill>
    </Beat>

    <Beat from={A1} to={CO}>
      <AbsoluteFill>
        <ReelBg />
        <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center" }}>
          <Tag at={4} tone="ember">Attempt 1</Tag>
        </div>
        {SCORECARD({ score: 54, target: 54, at: 20, chip: "Needs work", chipTone: "ember", mood: "wave", line: "Warm-up done. Next one's better." })}
        <FloatCard at={150} top={760}>
          <Label>Your answer</Label>
          <div style={{ height: 14 }} />
          <Transcript
            size={38}
            markAt={190}
            strikes={[]}
            parts={[{ t: "Umm,", filler: 0 }, { t: "so I'm a fresher," }, { t: "basically", filler: 1 }, { t: "from Pune." }, { t: "Like,", filler: 2 }, { t: "I did B.Tech and," }, { t: "basically,", filler: 3 }, { t: "I like coding." }]}
          />
        </FloatCard>
      </AbsoluteFill>
    </Beat>

    <Beat from={CO} to={A2}>
      <AbsoluteFill>
        <ReelBg />
        <Caption lines={["SpeakForge ka", "feedback."]} start={4} size={100} italicLast top={220} />
        <NotesCard at={30} top={500} title="Work on" items={["Lead with your strongest point.", "Cut “basically”. You said it 4 times.", "End with why you want this role."]} gap={16} />
        <BetterCard at={150} top={1060} text="“I'm a B.Tech grad who builds apps people use. I want to bring that to your team.”" />
      </AbsoluteFill>
    </Beat>

    <Beat from={A2} to={END}>
      <AbsoluteFill>
        <ReelBg />
        <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center" }}>
          <Tag at={4} tone="sage">Attempt 2</Tag>
        </div>
        {SCORECARD({ score: 86, target: 86, at: 20, chip: "Strong answer", chipTone: "sage", delta: "+32", mood: "happy", line: "That one was really good." })}
        <FloatCard at={150} top={760}>
          <Label>Your answer</Label>
          <div style={{ height: 14 }} />
          <Transcript size={38} strikes={[]} parts={[{ t: "I'm a B.Tech grad from Pune who builds apps people actually use. Last year my attendance app reached 300 daily users." }]} />
        </FloatCard>
      </AbsoluteFill>
    </Beat>

    <Beat from={END} to={BEFORE_AFTER_TOTAL} fade={1}>
      <AbsoluteFill>
        <ReelBg />
        <EndCard start={0} line="Roz ek sawaal. Bas 2 minute." />
      </AbsoluteFill>
    </Beat>
    <ReelAudio music="reel-before-after.wav" sfx={sfx} total={BEFORE_AFTER_TOTAL} />
  </AbsoluteFill>
);
