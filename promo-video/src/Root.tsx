import React from "react";
import { Composition, Folder } from "remotion";
import { FPS, H, T, W } from "./brand";
import { Promo } from "./Promo";
import { Hook } from "./scenes/Hook";
import { Brand } from "./scenes/Brand";
import { Practice } from "./scenes/Practice";
import { Fillers } from "./scenes/Fillers";
import { Progress } from "./scenes/Progress";
import { Outro } from "./scenes/Outro";
import { LaunchReel, LAUNCH_TOTAL } from "./reels/LaunchReel";
import { BeforeAfter, BEFORE_AFTER_TOTAL } from "./reels/BeforeAfter";
import { FillerCount, FILLER_TOTAL } from "./reels/FillerCount";
import { StreakStory, STREAK_TOTAL } from "./reels/StreakStory";
import { ThreeQuestions, QUESTIONS_TOTAL } from "./reels/ThreeQuestions";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* The full launch video. Set siteUrl (e.g. your live domain) once the app is deployed. */}
      <Composition id="SpeakForgePromo" component={Promo} width={W} height={H} fps={FPS} durationInFrames={T.total} defaultProps={{ siteUrl: "" }} />
      <Folder name="Reels">
        <Composition id="Reel-Launch" component={LaunchReel} width={1080} height={1920} fps={FPS} durationInFrames={LAUNCH_TOTAL} />
        <Composition id="Reel-BeforeAfter" component={BeforeAfter} width={1080} height={1920} fps={FPS} durationInFrames={BEFORE_AFTER_TOTAL} />
        <Composition id="Reel-FillerCount" component={FillerCount} width={1080} height={1920} fps={FPS} durationInFrames={FILLER_TOTAL} />
        <Composition id="Reel-Streak" component={StreakStory} width={1080} height={1920} fps={FPS} durationInFrames={STREAK_TOTAL} />
        <Composition id="Reel-3Questions" component={ThreeQuestions} width={1080} height={1920} fps={FPS} durationInFrames={QUESTIONS_TOTAL} />
      </Folder>
      <Folder name="Scenes">
        <Composition id="Hook" component={Hook} width={W} height={H} fps={FPS} durationInFrames={T.hook.dur} />
        <Composition id="Brand" component={Brand} width={W} height={H} fps={FPS} durationInFrames={T.brand.dur} />
        <Composition id="Practice" component={Practice} width={W} height={H} fps={FPS} durationInFrames={T.practice.dur} />
        <Composition id="Fillers" component={Fillers} width={W} height={H} fps={FPS} durationInFrames={T.fillers.dur} />
        <Composition id="Progress" component={Progress} width={W} height={H} fps={FPS} durationInFrames={T.progress.dur} />
        <Composition id="Outro" component={Outro} width={W} height={H} fps={FPS} durationInFrames={T.outro.dur} defaultProps={{ siteUrl: "" }} />
      </Folder>
    </>
  );
};
