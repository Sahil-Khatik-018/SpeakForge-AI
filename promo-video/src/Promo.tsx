import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { T } from "./brand";
import { Hook, FILLERS, HOOK_WORD_TICKS } from "./scenes/Hook";
import { Brand, BRAND_TAGLINE_AT } from "./scenes/Brand";
import { Practice, PRACTICE_CUES } from "./scenes/Practice";
import { Fillers, FILLER_CUES } from "./scenes/Fillers";
import { Progress, PROGRESS_CUES } from "./scenes/Progress";
import { Outro, OUTRO_CUES, OutroProps } from "./scenes/Outro";

type Cue = { at: number; src: string; vol: number };

// Master level: keeps the summed mix (music + effects) below clipping.
const MASTER = 0.68;

// Every sound effect, placed on the same frames as the motion it belongs to.
const cues: Cue[] = [
  ...HOOK_WORD_TICKS.map((at) => ({ at, src: "tick", vol: 0.55 })),
  ...FILLERS.map((w, i) => ({ at: w.at, src: "pop", vol: 0.32 + (i % 3) * 0.06 })),
  { at: 288, src: "riser", vol: 0.55 },
  { at: T.brand.from, src: "boom", vol: 0.95 },
  { at: T.brand.from + 2, src: "shimmer", vol: 0.45 },
  { at: T.brand.from + 46, src: "swish", vol: 0.4 },
  ...BRAND_TAGLINE_AT.map((a) => ({ at: T.brand.from + a, src: "tick", vol: 0.5 })),
  { at: T.practice.from - 6, src: "whoosh", vol: 0.55 },
  { at: T.practice.from + PRACTICE_CUES.windowIn + 4, src: "swish", vol: 0.35 },
  { at: T.practice.from + PRACTICE_CUES.clickRecord + 2, src: "click", vol: 0.85 },
  { at: T.practice.from + PRACTICE_CUES.recStart, src: "rec", vol: 0.45 },
  { at: T.practice.from + PRACTICE_CUES.clickStop + 2, src: "click", vol: 0.85 },
  { at: T.practice.from + PRACTICE_CUES.clickFeedback + 2, src: "click", vol: 0.85 },
  { at: T.practice.from + PRACTICE_CUES.result - 4, src: "swish", vol: 0.4 },
  ...PRACTICE_CUES.bars.map((a) => ({ at: T.practice.from + a, src: "tick", vol: 0.35 })),
  { at: T.practice.from + PRACTICE_CUES.scoreLands - 6, src: "ding", vol: 0.55 },
  { at: T.practice.from + PRACTICE_CUES.bubble, src: "pop", vol: 0.35 },
  { at: T.fillers.from - 4, src: "whoosh", vol: 0.55 },
  ...FILLER_CUES.strikes.map((a) => ({ at: T.fillers.from + a, src: "strike", vol: 0.45 })),
  ...[0, 5, 10].map((d) => ({ at: T.fillers.from + FILLER_CUES.chips + d, src: "pop", vol: 0.3 })),
  { at: T.fillers.from + FILLER_CUES.better - 4, src: "swish", vol: 0.45 },
  { at: T.progress.from - 4, src: "whoosh", vol: 0.5 },
  ...PROGRESS_CUES.cards.map((a) => ({ at: T.progress.from + a, src: "pop", vol: 0.3 })),
  ...PROGRESS_CUES.days.map((a) => ({ at: T.progress.from + a, src: "tick", vol: 0.38 })),
  { at: T.progress.from + PROGRESS_CUES.unlock, src: "unlock", vol: 0.55 },
  { at: T.progress.from + PROGRESS_CUES.unlock + 40, src: "pop", vol: 0.3 },
  { at: T.outro.from - 6, src: "whoosh", vol: 0.5 },
  { at: T.outro.from + 12, src: "boom", vol: 0.5 },
  { at: T.outro.from + 14, src: "shimmer", vol: 0.4 },
  ...OUTRO_CUES.tagline.map((a) => ({ at: T.outro.from + a, src: "tick", vol: 0.45 })),
  { at: T.outro.from + OUTRO_CUES.cta, src: "pop", vol: 0.35 },
  { at: T.outro.from + OUTRO_CUES.click + 2, src: "click", vol: 0.9 },
  { at: T.outro.from + OUTRO_CUES.click + 4, src: "ding", vol: 0.5 },
];

export const Promo: React.FC<OutroProps> = ({ siteUrl }) => {
  return (
    <AbsoluteFill style={{ background: "#12100D" }}>
      <Sequence name="1 · Hook" from={T.hook.from} durationInFrames={T.hook.dur}>
        <Hook />
      </Sequence>
      <Sequence name="2 · Brand reveal" from={T.brand.from} durationInFrames={T.brand.dur}>
        <Brand />
      </Sequence>
      <Sequence name="3 · Practice + score" from={T.practice.from} durationInFrames={T.practice.dur}>
        <Practice />
      </Sequence>
      <Sequence name="4a · Fillers caught" from={T.fillers.from} durationInFrames={T.fillers.dur}>
        <Fillers />
      </Sequence>
      <Sequence name="4b · Progress" from={T.progress.from} durationInFrames={T.progress.dur}>
        <Progress />
      </Sequence>
      <Sequence name="5 · Outro + CTA" from={T.outro.from} durationInFrames={T.outro.dur}>
        <Outro siteUrl={siteUrl} />
      </Sequence>

      <Audio
        src={staticFile("audio/music.wav")}
        volume={(f) => interpolate(f, [0, 30, 340, 360, 2300, 2400], [0, 0.42, 0.5, 0.7, 0.7, 0.55], { extrapolateRight: "clamp" }) * MASTER}
      />
      {cues.map((c, i) => (
        <Sequence key={i} name={`sfx ${c.src}`} from={c.at} layout="none">
          <Audio src={staticFile(`audio/${c.src}.wav`)} volume={c.vol * MASTER} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
