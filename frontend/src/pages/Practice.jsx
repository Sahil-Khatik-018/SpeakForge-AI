import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../context/useAuth";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Loader2, Mic, Pause, Play, RefreshCw, RotateCcw, Square } from "lucide-react";
import Mascot from "../components/brand/Mascot";
import { MASCOT_NAME } from "../components/brand/mascotName";
import { Card, Item, Note, Skeleton } from "../components/app/ui";
import { btn } from "../components/app/styles";
import { EASE } from "../components/landing/ease";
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

// Kinds of job the questions can be about. Values match TRACKS in the backend.
const TRACKS = [
  { value: "general", label: "General" },
  { value: "it", label: "IT" },
  { value: "sales", label: "Sales" },
  { value: "support", label: "Customer support" },
];
const TRACK_KEY = "speakforge-track";
const savedTrack = () => {
  const value = localStorage.getItem(TRACK_KEY);
  return TRACKS.some((t) => t.value === value) ? value : "general";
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
  const [track, setTrack] = useState(savedTrack);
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
      const res = await getPracticePrompt(difficulty, track);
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
  }, [difficulty, track]);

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

  const handleTrack = (value) => {
    if (busy || value === track) return;
    handleRetake();
    localStorage.setItem(TRACK_KEY, value);
    setTrack(value);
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
      ? `${MASCOT_NAME} is listening…`
      : status === "paused"
      ? "Paused"
      : status === "review"
      ? "Nice. Listen back or send it"
      : status === "submitting"
      ? "Coaching your answer…"
      : "Ready when you are";

  const tooShort = status === "review" && elapsedSeconds < MIN_DURATION_SECONDS;
  const formattedDifficulty =
    promptData.difficulty.charAt(0).toUpperCase() +
    promptData.difficulty.slice(1);
  const mimeLabel = (audioBlob?.type || "audio/webm").split(";")[0];


  const busy = status === "recording" || status === "paused" || status === "submitting";
  const mood =
    status === "recording"
      ? "listening"
      : status === "submitting"
        ? "thinking"
        : status === "paused"
          ? "sleepy"
          : status === "review"
            ? "happy"
            : "wave";
  const live = status === "recording";

  return (
    <AppShell
      activePage="practice"
      onNavigate={onNavigate}
      user={user}
      onLogout={logout}
      maxWidthClass="max-w-4xl"
      hideMobileNav={true}
      hideMobileHeader={true}
      headerLeft={<span>Studio · {formattedDifficulty}</span>}
    >
      {audioUrl && <audio ref={audioElRef} src={audioUrl} onEnded={() => setIsPlayingPreview(false)} />}

      {/* Mobile top bar */}
      <Item className="md:hidden flex items-center justify-between gap-3">
        <button type="button" onClick={onBackToDashboard} aria-label="Back to home" className="w-10 h-10 rounded-full border border-line bg-card grid place-items-center text-fg">
          <ArrowLeft size={18} />
        </button>
        <span className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-muted">Studio · {formattedDifficulty}</span>
        <button
          type="button"
          onClick={handleSwitchPrompt}
          disabled={loadingPrompt || busy}
          aria-label="New question"
          className="w-10 h-10 rounded-full border border-line bg-card grid place-items-center text-fg disabled:opacity-35"
        >
          <RefreshCw size={17} />
        </button>
      </Item>

      {/* Question */}
      <Item>
        <Card className="p-6 sm:p-9 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 h-8 px-3 rounded-full bg-card-2 font-label text-[12.5px] text-fg">
                <span className="w-1.5 h-1.5 rounded-full bg-ember" />
                {formattedDifficulty} · {promptData.category}
              </span>
              <span className="font-mono text-[11.5px] text-muted">1–2 min · min 5s · max 3:00</span>
            </div>
            <button type="button" onClick={handleSwitchPrompt} disabled={loadingPrompt || busy} className={`${btn.quiet} hidden md:inline-flex`}>
              <RefreshCw size={15} />
              New question
            </button>
          </div>

          <div role="radiogroup" aria-label="Questions for" className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-label text-[13px] text-muted">Questions for</span>
            {TRACKS.map((t) => (
              <button
                key={t.value}
                type="button"
                role="radio"
                aria-checked={track === t.value}
                disabled={busy}
                onClick={() => handleTrack(t.value)}
                className={`h-8 px-3 rounded-full font-label text-[13px] transition-colors disabled:opacity-50 ${
                  track === t.value ? "bg-invert text-on-invert" : "border border-line text-fg hover:border-fg/40"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.h1
              key={loadingPrompt ? "loading" : promptData.prompt}
              initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
              transition={{ duration: 0.5, ease: EASE }}
              className="font-serif text-[30px] sm:text-[42px] leading-[1.08] tracking-[-0.01em] text-fg text-balance"
            >
              {loadingPrompt ? (
                <span role="status" aria-label="Picking a question for you" className="flex flex-col gap-3 py-1">
                  <Skeleton className="h-8 sm:h-10 w-full" />
                  <Skeleton className="h-8 sm:h-10 w-2/3" />
                </span>
              ) : (
                <>&ldquo;{promptData.prompt}&rdquo;</>
              )}
            </motion.h1>
          </AnimatePresence>
        </Card>
      </Item>

      {error && <Note>{error}</Note>}

      {/* Studio */}
      <Item>
        <section className="relative overflow-hidden rounded-[28px] bg-ink text-paper dark:bg-card dark:ring-1 dark:ring-line p-6 sm:p-9 flex flex-col items-center gap-7">
          <div className="w-full flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2.5 font-label text-[14px] text-paper/80">
              <span className="relative flex w-2.5 h-2.5">
                {live && <span className="absolute inset-0 rounded-full bg-ember animate-ping opacity-60" />}
                <span className={`relative w-2.5 h-2.5 rounded-full ${live ? "bg-ember" : "bg-paper/30"}`} />
              </span>
              {statusLabel}
            </span>
            <span className="font-mono text-[22px] sm:text-[26px] tabular-nums">
              {formatTimer(elapsedSeconds)}
              <span className="text-paper/35 text-[14px]"> / 03:00</span>
            </span>
          </div>

          <Mascot size={116} mood={mood} />

          <div className="w-full h-24 sm:h-28 rounded-2xl bg-paper/[0.04] border border-paper/10 px-4 flex items-center justify-center gap-[5px]" aria-hidden="true">
            {bars.map((pct, idx) => (
              <motion.span
                key={idx}
                animate={{ height: `${Math.max(14, Math.round(pct * (live ? 0.9 : 0.45)))}%` }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className={`w-[6px] rounded-full ${live ? "bg-ember" : status === "review" ? "bg-sun/70" : "bg-paper/20"}`}
              />
            ))}
          </div>

          <div className="w-full h-1 rounded-full bg-paper/10 overflow-hidden">
            <motion.div className="h-full bg-ember rounded-full" animate={{ width: `${progressPct}%` }} transition={{ duration: 0.4 }} />
          </div>

          {/* Controls */}
          {status !== "review" && status !== "submitting" && (
            <div className="flex items-center justify-center gap-5 sm:gap-8">
              {busy && (
                <button
                  type="button"
                  onClick={togglePause}
                  className="h-11 px-5 rounded-full border border-paper/15 font-label text-[14px] text-paper hover:bg-paper/10 inline-flex items-center gap-2 transition-colors"
                >
                  {status === "paused" ? <Play size={16} /> : <Pause size={16} />}
                  {status === "paused" ? "Resume" : "Pause"}
                </button>
              )}

              <motion.button
                type="button"
                onClick={status === "idle" ? startRecording : stopRecording}
                disabled={status === "idle" && (loadingPrompt || !promptData.prompt)}
                aria-label={status === "idle" ? "Start recording" : "Stop recording"}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                className="relative w-[88px] h-[88px] rounded-full grid place-items-center disabled:opacity-40"
              >
                {live && (
                  <>
                    <motion.span className="absolute inset-0 rounded-full bg-ember/25" animate={{ scale: [1, 1.45], opacity: [0.7, 0] }} transition={{ duration: 1.6, repeat: Infinity }} />
                    <motion.span className="absolute inset-0 rounded-full bg-ember/25" animate={{ scale: [1, 1.45], opacity: [0.7, 0] }} transition={{ duration: 1.6, repeat: Infinity, delay: 0.8 }} />
                  </>
                )}
                <span className="absolute inset-0 rounded-full bg-ember" />
                <span className="relative text-ink">
                  {status === "idle" ? <Mic size={32} strokeWidth={2.2} /> : <Square size={26} fill="currentColor" />}
                </span>
              </motion.button>

              {busy && (
                <button
                  type="button"
                  onClick={handleRetake}
                  className="h-11 px-5 rounded-full border border-paper/15 font-label text-[14px] text-paper hover:bg-paper/10 inline-flex items-center gap-2 transition-colors"
                >
                  <RotateCcw size={16} />
                  Retake
                </button>
              )}
            </div>
          )}

          {status === "idle" && (
            <p className="-mt-2 font-body text-[13px] text-paper/45">Tap the mic and answer like you would in the room.</p>
          )}

          {/* Review & submit */}
          <AnimatePresence>
            {(status === "review" || status === "submitting") && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: EASE }}
                className="w-full flex flex-col gap-4"
              >
                {tooShort && (
                  <p className="text-center font-label text-[13px] text-sun">
                    That was only {elapsedSeconds}s. Record at least 5 seconds so there&apos;s something to coach.
                  </p>
                )}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 rounded-2xl bg-paper/[0.05] border border-paper/10 p-3 sm:pl-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={togglePreviewPlayback}
                      aria-label={isPlayingPreview ? "Pause your recording" : "Play your recording"}
                      className="w-11 h-11 rounded-full bg-paper text-ink grid place-items-center hover:scale-105 transition-transform"
                    >
                      {isPlayingPreview ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" className="ml-0.5" />}
                    </button>
                    <div className="flex flex-col">
                      <span className="font-label text-[14px] text-paper">Listen back</span>
                      <span className="font-mono text-[11.5px] text-paper/45 tabular-nums">
                        {formatTimer(elapsedSeconds)} · {mimeLabel}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRetake}
                      disabled={status === "submitting"}
                      className="flex-1 sm:flex-none h-11 px-5 rounded-full border border-paper/15 font-label text-[14px] text-paper hover:bg-paper/10 disabled:opacity-40 inline-flex items-center justify-center gap-2"
                    >
                      <RotateCcw size={15} />
                      Re-record
                    </button>
                    <button type="button" onClick={handleSubmit} disabled={tooShort || status === "submitting"} className={`${btn.ember} flex-1 sm:flex-none`}>
                      {status === "submitting" ? (
                        <>
                          <Loader2 size={17} className="animate-spin" />
                          Coaching…
                        </>
                      ) : (
                        <>
                          Get feedback
                          <ArrowRight size={16} />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="pointer-events-none absolute -left-24 -bottom-24 w-72 h-72 rounded-full border border-paper/[0.06]" aria-hidden="true" />
        </section>
      </Item>

      <p className="text-center font-mono text-[11.5px] text-muted pb-4">Audio is processed in memory and never stored.</p>
    </AppShell>
  );
}
