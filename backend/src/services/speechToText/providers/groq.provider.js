import ApiError from "../../../utils/ApiError.js";

const GROQ_TRANSCRIPTION_URL =
  "https://api.groq.com/openai/v1/audio/transcriptions";
const GROQ_STT_MODEL = "whisper-large-v3-turbo";

const MIME_TO_EXT = {
  "audio/webm": "webm",
  "audio/mp4": "m4a",
  "audio/m4a": "m4a",
  "audio/x-m4a": "m4a",
  "audio/aac": "aac",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/wave": "wav",
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/flac": "flac",
};

const resolveAudioFilename = (mimetype, originalName) => {
  const baseMime = (mimetype || "").split(";")[0].toLowerCase().trim();
  const ext = MIME_TO_EXT[baseMime];
  if (ext) return `audio.${ext}`;
  return originalName || "audio.webm";
};

/**
 * Transcribes an audio buffer using Groq's Whisper-compatible endpoint.
 *
 * @param {Buffer} audioBuffer - Raw audio bytes (from multer memory storage).
 * @param {string} mimetype - The audio file's MIME type.
 * @param {string} originalName - Original filename, used to hint the format.
 * @returns {Promise<string>} The transcript text.
 */
const transcribeWithGroq = async (
  audioBuffer,
  mimetype,
  originalName,
  options = {}
) => {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new ApiError(500, "Speech-to-text provider is not configured.");
  }

  const startedAt = Date.now();
  const formData = new FormData();
  const audioBlob = new Blob([audioBuffer], { type: mimetype });

  formData.append(
    "file",
    audioBlob,
    resolveAudioFilename(mimetype, originalName)
  );
  formData.append("model", GROQ_STT_MODEL);
  formData.append("language", "en");
  formData.append("response_format", "verbose_json");
  formData.append("timestamp_granularities[]", "segment");
  formData.append("timestamp_granularities[]", "word");
  formData.append(
    "prompt",
    "Um, uh, like, you know, basically, actually, well, so, I mean."
  );

  let response;

  try {
    response = await fetch(GROQ_TRANSCRIPTION_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: formData,
      signal: AbortSignal.timeout(25000),
    });
  } catch (err) {
    options.onUsage?.({
      stage: "stt",
      provider: "groq",
      model: GROQ_STT_MODEL,
      latencyMs: Date.now() - startedAt,
      status: "error",
    });
    if (err.name === "TimeoutError") {
      throw new ApiError(504, "Speech-to-text timed out. Please try again.");
    }
    throw new ApiError(502, "Failed to reach the speech-to-text provider.");
  }

  if (!response.ok) {
    options.onUsage?.({
      stage: "stt",
      provider: "groq",
      model: GROQ_STT_MODEL,
      latencyMs: Date.now() - startedAt,
      status: "error",
    });
    let providerMessage = "";
    try {
      const errorBody = await response.json();
      providerMessage = errorBody?.error?.message || "";
    } catch {
      // ignore parse failure, use generic message below
    }

    // Provider details go to the server log only; the user gets a plain message.
    console.warn(`⚠️ Groq STT returned ${response.status}: ${providerMessage}`);
    throw new ApiError(502, "We couldn't transcribe that recording. Please try again.");
  }

  const data = await response.json();

  const audioDuration = Number(data.duration) || 0;
  options.onUsage?.({
    stage: "stt",
    provider: "groq",
    model: GROQ_STT_MODEL,
    audioSeconds: audioDuration,
    latencyMs: Date.now() - startedAt,
    status: "success",
  });

  // Checked after logging: a silent recording uses up the quota too.
  if (!data.text || !data.text.trim()) {
    throw new ApiError(
      422,
      "No speech was detected in the recording. Please try again."
    );
  }

  if (options.includeDetails) {
    return {
      text: data.text.trim(),
      duration: audioDuration,
      segments: Array.isArray(data.segments) ? data.segments : [],
      words: Array.isArray(data.words) ? data.words : [],
    };
  }

  return data.text.trim();
};

export default transcribeWithGroq;
