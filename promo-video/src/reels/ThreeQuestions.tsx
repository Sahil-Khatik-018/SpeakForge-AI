import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Mic } from "lucide-react";
import { C, sans } from "../brand";
import { sp } from "../lib/anim";
import { BigQuestion, WrongRight } from "./cards";
import { Beat, Caption, EndCard, ReelAudio, ReelBg, Sfx } from "./kit";

// "3 questions freshers get stuck on": value content, with the fix for each.
export const QUESTIONS_TOTAL = 1440;
const SEG = 330;
const Q0 = 150;
const END = Q0 + SEG * 3; // 1140

const QS = [
  { q: "Tell me about yourself.", wrong: "Poori biodata suna dena.", right: "Present → past → why this role. 45 seconds me khatam." },
  { q: "Why should we hire you?", wrong: "“I'm hardworking and a quick learner.”", right: "Ek proof do: project, number, result." },
  { q: "Explain your final-year project.", wrong: "Seedha tech jargon se shuru karna.", right: "Problem → aapne kya banaya → result." },
];

const sfx: Sfx[] = [
  { at: 4, src: "tick", vol: 0.5 },
  { at: 18, src: "tick", vol: 0.5 },
  { at: 32, src: "tick", vol: 0.5 },
  { at: 118, src: "riser", vol: 0.45 },
  { at: Q0, src: "boom", vol: 0.55 },
  ...QS.flatMap((_, i) => {
    const s = Q0 + i * SEG;
    return [
      ...(i ? [{ at: s - 6, src: "whoosh", vol: 0.5 }] : []),
      { at: s + 6, src: "swish", vol: 0.35 },
      { at: s + 60, src: "pop", vol: 0.35 },
      { at: s + 82, src: "strike", vol: 0.45 },
      { at: s + 100, src: "ding", vol: 0.35 },
      { at: s + 170, src: "tick", vol: 0.4 },
    ];
  }),
  { at: END - 4, src: "whoosh", vol: 0.45 },
  { at: END + 6, src: "shimmer", vol: 0.35 },
  { at: END + 70, src: "pop", vol: 0.35 },
];

const PracticeHint: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const p = sp(f, at, { damping: 200, stiffness: 110 });
  return (
    <div style={{ position: "absolute", top: 1330, left: 90, right: 90, display: "flex", alignItems: "center", gap: 18, fontFamily: sans, fontSize: 36, color: C.muted, opacity: p, translate: `0px ${(1 - p) * 20}px` }}>
      <div style={{ width: 64, height: 64, borderRadius: 32, background: C.ember, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Mic size={32} color={C.ink} />
      </div>
      Ise bol ke practice karo, SpeakForge score dega.
    </div>
  );
};

export const ThreeQuestions: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    <Beat from={0} to={Q0} fade={12}>
      <AbsoluteFill>
        <ReelBg />
        <Caption lines={["3 sawaal jahan", "freshers atak", "jaate hain."]} start={4} size={120} italicLast top={640} />
      </AbsoluteFill>
    </Beat>
    {QS.map((item, i) => (
      <Beat key={i} from={Q0 + i * SEG} to={Q0 + (i + 1) * SEG}>
        <AbsoluteFill>
          <ReelBg />
          <div style={{ position: "absolute", top: 260, left: 90, right: 90 }}>
            <BigQuestion at={6} n={i + 1} q={item.q} />
          </div>
          <div style={{ position: "absolute", top: 700, left: 90, right: 90 }}>
            <WrongRight at={60} wrong={item.wrong} right={item.right} />
          </div>
          <PracticeHint at={170} />
        </AbsoluteFill>
      </Beat>
    ))}
    <Beat from={END} to={QUESTIONS_TOTAL} fade={1}>
      <AbsoluteFill>
        <ReelBg />
        <EndCard start={0} line="Inhe bol ke practice karo." />
      </AbsoluteFill>
    </Beat>
    <ReelAudio music="reel-questions.wav" sfx={sfx} total={QUESTIONS_TOTAL} />
  </AbsoluteFill>
);
