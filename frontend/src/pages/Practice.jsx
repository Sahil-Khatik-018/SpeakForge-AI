import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../context/useAuth";
import {
  getPracticePrompt,
  submitPractice,
} from "../services/practice.service";
import AppShell from "../components/AppShell.jsx";

const MIN_DURATION_SECONDS = 5;
const MAX_DURATION_SECONDS = 180;
const BAR_COUNT = 15;
const INITIAL_BARS = [25, 50, 68, 42, 60, 34, 85, 52, 30, 68, 44, 76, 38, 52, 26];

const formatTimer = (sec) => {
  const safe = Math.max(0, Math.floor(sec));
  const mins = String(Math.floor(safe / 60)).padStart(2, "0");
  const rem = String(safe % 60).padStart(2, "0");
  return `${mins}:${rem}`;
};

const pickSupportedMimeType = () => {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return "";
};

export default function Practice({
  difficulty = "easy",
  onNavigate,
  onComplete,
  onBackToDashboard,
}) {
  const { user, updateUser, logout } = useAuth();
  const [promptData, setPromptData] = useState({
    prompt: "",
    difficulty: difficulty || "easy",
    category: "Speaking",
  });
  const [loadingPrompt, setLoadingPrompt] = useState(true);
  const [error, setError] = useState("");

  const [status, setStatus] = useState("idle"); // idle | recording | paused | review | submitting
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [bars, setBars] = useState(INITIAL_BARS);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const rafRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const audioElRef = useRef(null);
  const elapsedRef = useRef(0);
  const activeUrlRef = useRef("");

  const cleanupAudioResources = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    analyserRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const clearPreviewRecording = useCallback(() => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
      activeUrlRef.current = "";
    }
    setIsPlayingPreview(false);
    setAudioBlob(null);
    setAudioUrl("");
  }, []);

  const fetchPrompt = useCallback(async () => {
    setLoadingPrompt(true);
    setError("");
    try {
      const res = await getPracticePrompt(difficulty);
      setPromptData({
        prompt: res.prompt || "",
        difficulty: res.difficulty || difficulty || "easy",
        category: res.category || "Communication",
      });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Couldn't load a speaking prompt right now."
      );
    } finally {
      setLoadingPrompt(false);
    }
  }, [difficulty]);

  useEffect(() => {
    fetchPrompt();
    return () => {
      cleanupAudioResources();
      clearPreviewRecording();
    };
  }, [fetchPrompt, cleanupAudioResources, clearPreviewRecording]);

  const stopRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    } else {
      cleanupAudioResources();
    }
  }, [cleanupAudioResources]);

  const startWaveformLoop = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser) return;
    const data = new Uint8Array(analyser.frequencyBinCount);

    const tick = () => {
      if (!analyserRef.current) return;
      analyser.getByteFrequencyData(data);
      const step = Math.max(1, Math.floor(data.length / BAR_COUNT));
      const nextBars = [];
      for (let i = 0; i < BAR_COUNT; i += 1) {
        const val = data[Math.min(data.length - 1, i * step)] || 0;
        nextBars.push(Math.max(18, Math.min(100, Math.round((val / 255) * 100))));
      }
      setBars(nextBars);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      elapsedRef.current += 1;
      setElapsedSeconds(elapsedRef.current);
      if (elapsedRef.current >= MAX_DURATION_SECONDS) {
        stopRecording();
      }
    }, 1000);
  }, [stopRecording]);

  const startRecording = async () => {
    if (loadingPrompt || !promptData.prompt) return;
    setError("");
    clearPreviewRecording();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError("Your browser does not support microphone recording.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = pickSupportedMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      elapsedRef.current = 0;
      setElapsedSeconds(0);

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        cleanupAudioResources();
        const blobType = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: blobType });
        const url = URL.createObjectURL(blob);
        activeUrlRef.current = url;
        setAudioBlob(blob);
        setAudioUrl(url);
        setBars(INITIAL_BARS);
        setStatus("review");
      };

      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          audioContextRef.current = ctx;
          analyserRef.current = analyser;
          startWaveformLoop();
        }
      } catch {
        // Fallback smoothly if Web Audio analyser isn't available.
      }

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setStatus("recording");
      startTimer();
    } catch {
      cleanupAudioResources();
      setError(
        "Microphone access was blocked or unavailable. Please allow mic permissions in your browser."
      );
    }
  };

  const togglePause = () => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;

    if (status === "recording") {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (typeof recorder.pause === "function" && recorder.state === "recording") {
        recorder.pause();
      }
      setStatus("paused");
    } else if (status === "paused") {
      if (typeof recorder.resume === "function" && recorder.state === "paused") {
        recorder.resume();
      }
      setStatus("recording");
      startTimer();
    }
  };

  const handleRetake = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.onstop = () => {
        cleanupAudioResources();
      };
      recorder.stop();
    } else {
      cleanupAudioResources();
    }
    clearPreviewRecording();
    elapsedRef.current = 0;
    setElapsedSeconds(0);
    setBars(INITIAL_BARS);
    setError("");
    setStatus("idle");
  };

  const handleSwitchPrompt = async () => {
    if (status === "recording" || status === "paused" || status === "submitting") {
      return;
    }
    handleRetake();
    await fetchPrompt();
  };

  const togglePreviewPlayback = () => {
    const el = audioElRef.current;
    if (!el || !audioUrl) return;
    if (el.paused) {
      el.play().catch(() => {});
      setIsPlayingPreview(true);
    } else {
      el.pause();
      setIsPlayingPreview(false);
    }
  };

  const handleSubmit = async () => {
    if (!audioBlob || status === "submitting") return;
    if (elapsedSeconds < MIN_DURATION_SECONDS) {
      setError("Please speak for at least 5 seconds before submitting.");
      return;
    }

    setError("");
    setStatus("submitting");
    try {
      const res = await submitPractice(
        promptData.prompt,
        audioBlob,
        elapsedSeconds
      );
      if (res.user) {
        updateUser(res.user);
      }
      if (res.session) {
        clearPreviewRecording();
        onComplete(res.session);
      }
    } catch (err) {
      setStatus("review");
      setError(
        err?.response?.data?.message ||
          "Could not evaluate your recording. Please try submitting again."
      );
    }
  };

  const progressPct = Math.min(
    100,
    Math.round((elapsedSeconds / MAX_DURATION_SECONDS) * 100)
  );
  const statusLabel =
    status === "recording"
      ? "Go ahead, I'm listening..."
      : status === "paused"
      ? "Recording paused"
      : status === "review"
      ? "Ready to review or submit"
      : status === "submitting"
      ? "Transcribing & evaluating your speech..."
      : "Ready to record";

  const tooShort = status === "review" && elapsedSeconds < MIN_DURATION_SECONDS;
  const formattedDifficulty =
    promptData.difficulty.charAt(0).toUpperCase() +
    promptData.difficulty.slice(1);
  const mimeLabel = (audioBlob?.type || "audio/webm").split(";")[0];

  return (
    <AppShell
      activePage="practice"
      onNavigate={onNavigate}
      user={user}
      onLogout={logout}
      maxWidthClass="max-w-4xl"
      hideMobileNav={true}
      hideMobileHeader={true}
      headerLeft={
        <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary">
          Speaking Studio · Live Mic
        </span>
      }
    >
      {/* Hidden audio preview element */}
      {audioUrl && (
        <audio
          ref={audioElRef}
          src={audioUrl}
          onEnded={() => setIsPlayingPreview(false)}
        />
      )}

      {/* Mobile Full-Bleed Obsidian Wrapper / Desktop Clean Workspace */}
      <div className="-mx-gutter-md -my-gutter-lg px-gutter-md py-gutter-md min-h-screen bg-dark-background text-dark-on-surface flex flex-col justify-between gap-gutter-lg md:mx-0 md:my-0 md:p-0 md:min-h-0 md:bg-transparent md:text-inherit">
        {/* Mobile Top Glassy Bar */}
        <header className="flex md:hidden items-center justify-between gap-gutter-sm">
          <button
            type="button"
            onClick={onBackToDashboard}
            aria-label="Back to dashboard"
            className="w-10 h-10 rounded-full bg-dark-surface/80 backdrop-blur-md border border-dark-outline flex items-center justify-center text-dark-on-surface"
          >
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              arrow_back
            </span>
          </button>
          <span className="font-label text-label-md text-dark-on-surface">
            Voice Assessment
          </span>
          <button
            type="button"
            onClick={handleSwitchPrompt}
            disabled={
              status === "recording" ||
              status === "paused" ||
              status === "submitting"
            }
            aria-label="Switch prompt"
            className="w-10 h-10 rounded-full bg-dark-surface/80 backdrop-blur-md border border-dark-outline flex items-center justify-center text-dark-on-surface disabled:opacity-40"
          >
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              refresh
            </span>
          </button>
        </header>

        {/* Desktop Prompt Presentation Card */}
        <article className="hidden md:flex bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md border border-light-outline dark:border-dark-outline rounded-xl p-gutter-lg sm:p-gutter-xl flex-col gap-gutter-md shadow-sm">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-light-surface-secondary dark:bg-dark-surface-secondary border border-light-outline dark:border-dark-outline font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                {formattedDifficulty} · {promptData.category}
              </span>
              <span className="font-label text-label-md text-light-on-surface-secondary dark:text-dark-on-surface-secondary tabular-nums">
                Target: 1–2 min · Min: 5s · Max: 3:00
              </span>
            </div>

            <button
              type="button"
              onClick={handleSwitchPrompt}
              disabled={
                loadingPrompt ||
                status === "recording" ||
                status === "paused" ||
                status === "submitting"
              }
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-[10px] bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-secondary dark:hover:bg-dark-surface-secondary disabled:opacity-40"
            >
              <span
                className="material-symbols-outlined text-body-lg"
                aria-hidden="true"
              >
                refresh
              </span>
              <span>Switch Prompt</span>
            </button>
          </header>

          <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance">
            {loadingPrompt
              ? "Loading speaking prompt..."
              : `“${promptData.prompt}”`}
          </h1>
        </article>

        {/* Mobile Prompt Centerpiece */}
        <div className="md:hidden text-center flex flex-col gap-gutter-xs pt-gutter-sm">
          <span className="font-label text-label-md text-dark-on-surface-secondary">
            {statusLabel}
          </span>
          <h1 className="font-headline text-headline-lg-mobile text-dark-on-surface text-balance">
            {loadingPrompt
              ? "Loading prompt..."
              : `“${promptData.prompt}”`}
          </h1>
        </div>

        {error && (
          <div
            role="alert"
            className="p-gutter-md rounded-lg bg-dark-surface border border-error flex items-start gap-gutter-sm text-dark-on-surface"
          >
            <span
              className="material-symbols-outlined text-title-md text-error shrink-0"
              aria-hidden="true"
            >
              error
            </span>
            <p className="font-body text-body-md">{error}</p>
          </div>
        )}

        {/* Glassy Obsidian Audio Studio */}
        <article className="md:bg-dark-background md:border md:border-dark-outline md:rounded-xl md:p-gutter-xl md:shadow-lg flex flex-col items-center gap-gutter-lg text-dark-on-surface">
          <div className="w-full hidden md:flex items-center justify-between gap-gutter-md">
            <div className="inline-flex items-center gap-gutter-sm">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  status === "recording"
                    ? "bg-accent animate-pulse"
                    : "bg-dark-on-surface-secondary"
                }`}
              />
              <span className="font-label text-label-lg text-dark-on-surface">
                {statusLabel}
              </span>
            </div>
            <div className="font-mono text-mono-lg text-dark-on-surface tabular-nums">
              <span>{formatTimer(elapsedSeconds)}</span>
              <span className="text-dark-on-surface-secondary text-body-lg">
                {" "}
                / 03:00
              </span>
            </div>
          </div>

          <div className="md:hidden font-mono text-display-lg-mobile text-dark-on-surface tabular-nums">
            {formatTimer(elapsedSeconds)}{" "}
            <span className="text-body-lg text-dark-on-surface-secondary">
              / 03:00
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1.5 rounded-full bg-dark-surface-secondary overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all duration-state-change"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Luminous Lime Frequency Waveform */}
          <div
            className="w-full h-24 md:h-28 rounded-xl bg-dark-surface/80 backdrop-blur-md border border-dark-outline px-gutter-md md:px-gutter-lg flex items-center justify-center gap-1.5"
            aria-hidden="true"
          >
            {bars.map((pct, idx) => {
              const isHighlighted = idx % 3 !== 0 || status === "recording";
              return (
                <span
                  key={idx}
                  className={`w-1.5 rounded-full transition-all duration-150 ${
                    status === "recording"
                      ? "bg-accent"
                      : isHighlighted
                      ? "bg-dark-on-surface-secondary/70"
                      : "bg-dark-surface-secondary"
                  }`}
                  style={{ height: `${Math.max(16, Math.round(pct * 0.85))}%` }}
                />
              );
            })}
          </div>

          {/* Concentric-Ring Orb + Controls */}
          <div className="flex flex-wrap items-center justify-center gap-gutter-lg md:gap-gutter-xl">
            {(status === "recording" || status === "paused") && (
              <button
                type="button"
                onClick={togglePause}
                className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-dark-surface/90 border border-dark-outline font-label text-label-lg text-dark-on-surface hover:bg-dark-surface-secondary transition-colors duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  {status === "paused" ? "play_arrow" : "pause"}
                </span>
                <span>{status === "paused" ? "Resume" : "Pause"}</span>
              </button>
            )}

            {status === "idle" && (
              <button
                type="button"
                onClick={startRecording}
                disabled={loadingPrompt || !promptData.prompt}
                aria-label="Start recording"
                className="w-24 h-24 md:w-20 md:h-20 rounded-full bg-accent/20 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform duration-state-change disabled:opacity-40"
              >
                <span className="w-16 h-16 md:w-14 md:h-14 rounded-full bg-accent text-on-accent flex items-center justify-center shadow-md">
                  <span
                    className="material-symbols-outlined text-headline-md"
                    aria-hidden="true"
                  >
                    mic
                  </span>
                </span>
              </button>
            )}

            {(status === "recording" || status === "paused") && (
              <button
                type="button"
                onClick={stopRecording}
                aria-label="Stop recording"
                className="w-24 h-24 md:w-20 md:h-20 rounded-full bg-accent/20 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform duration-state-change"
              >
                <span className="w-16 h-16 md:w-14 md:h-14 rounded-full bg-accent text-on-accent flex items-center justify-center shadow-md">
                  <span
                    className="material-symbols-outlined text-headline-md"
                    aria-hidden="true"
                  >
                    stop
                  </span>
                </span>
              </button>
            )}

            {(status === "recording" || status === "paused") && (
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-dark-surface/90 border border-dark-outline font-label text-label-lg text-dark-on-surface hover:bg-dark-surface-secondary transition-colors duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  replay
                </span>
                <span>Retake</span>
              </button>
            )}
          </div>

          {/* Post-Stop Review & Submit Bar */}
          {(status === "review" || status === "submitting") && (
            <div className="w-full pt-gutter-md border-t border-dark-outline flex flex-col gap-gutter-md">
              {tooShort && (
                <p className="font-label text-label-md text-warning text-center">
                  Recording is under 5 seconds ({elapsedSeconds}s). Please
                  re-record a slightly longer answer.
                </p>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={togglePreviewPlayback}
                    aria-label={
                      isPlayingPreview
                        ? "Pause recorded audio preview"
                        : "Play recorded audio preview"
                    }
                    className="w-10 h-10 rounded-full bg-dark-surface-secondary border border-dark-outline flex items-center justify-center text-dark-on-surface hover:opacity-80"
                  >
                    <span
                      className="material-symbols-outlined text-title-lg"
                      aria-hidden="true"
                    >
                      {isPlayingPreview ? "pause" : "play_arrow"}
                    </span>
                  </button>
                  <div className="flex flex-col">
                    <span className="font-label text-label-md text-dark-on-surface">
                      Preview Recording
                    </span>
                    <span className="font-mono text-mono-md text-dark-on-surface-secondary tabular-nums">
                      {formatTimer(elapsedSeconds)} · {mimeLabel}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={handleRetake}
                    disabled={status === "submitting"}
                    className="px-gutter-lg py-gutter-sm rounded-full bg-dark-surface border border-dark-outline font-label text-label-lg text-dark-on-surface hover:bg-dark-surface-secondary disabled:opacity-40"
                  >
                    Re-record
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={tooShort || status === "submitting"}
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-sm rounded-full bg-accent text-on-accent font-label text-label-lg hover:opacity-90 disabled:opacity-40"
                  >
                    <span>
                      {status === "submitting"
                        ? "Evaluating..."
                        : "Submit Recording"}
                    </span>
                    <span
                      className="material-symbols-outlined text-title-md"
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </article>

        <p className="md:hidden text-center font-label text-label-md text-dark-on-surface-secondary pb-gutter-xs">
          Audio processed in memory · Never stored
        </p>
      </div>
    </AppShell>
  );
}
