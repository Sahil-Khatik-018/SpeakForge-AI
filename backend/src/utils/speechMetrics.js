const PAUSE_THRESHOLD_SECONDS = 1.5;

const getPaceFeedback = (wpm) => {
  if (!wpm || wpm <= 0) return "";
  if (wpm < 95) {
    return "Slow pace — try connecting sentences more smoothly.";
  }
  if (wpm <= 155) {
    return "Natural, well-paced speaking speed.";
  }
  return "Fast pace — slow down slightly for clearer delivery.";
};

/**
 * Computes deterministic speaking habit metrics (WPM, pause count, longest pause)
 * from the transcript and Groq Whisper timestamps.
 */
export const computeSpeechMetrics = ({
  transcript,
  durationSeconds,
  audioDuration,
  segments = [],
  words = [],
}) => {
  const wordTokens = String(transcript || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const wordCount = wordTokens.length;

  const timeline =
    Array.isArray(words) && words.length > 1
      ? words
      : Array.isArray(segments) && segments.length > 1
        ? segments
        : [];

  let pauseCount = 0;
  let longestPauseSeconds = 0;

  for (let i = 1; i < timeline.length; i += 1) {
    const prevEnd = Number(timeline[i - 1]?.end);
    const currStart = Number(timeline[i]?.start);
    if (Number.isFinite(prevEnd) && Number.isFinite(currStart)) {
      const gap = currStart - prevEnd;
      if (gap >= PAUSE_THRESHOLD_SECONDS) {
        pauseCount += 1;
        if (gap > longestPauseSeconds) {
          longestPauseSeconds = gap;
        }
      }
    }
  }

  const lastSegmentEnd =
    Array.isArray(segments) && segments.length > 0
      ? Number(segments[segments.length - 1]?.end)
      : 0;

  const resolvedDuration =
    Number(audioDuration) > 0
      ? Number(audioDuration)
      : Number(durationSeconds) > 0
        ? Number(durationSeconds)
        : lastSegmentEnd > 0
          ? lastSegmentEnd
          : 0;

  const spokenDurationSeconds = Math.round(resolvedDuration);
  const wordsPerMinute =
    resolvedDuration > 0 && wordCount > 0
      ? Math.round((wordCount / resolvedDuration) * 60)
      : 0;

  return {
    wordsPerMinute,
    wordCount,
    spokenDurationSeconds,
    pauseCount,
    longestPauseSeconds: Number(longestPauseSeconds.toFixed(1)),
    paceFeedback: getPaceFeedback(wordsPerMinute),
  };
};
