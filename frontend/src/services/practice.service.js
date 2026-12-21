import api from "./api.js";

export const getPracticePrompt = async (difficulty = "easy", track = "general") => {
  const response = await api.get("/practice/prompt", {
    params: { difficulty, track },
  });
  return response.data;
};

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

const getAudioFilename = (mimeType) => {
  const baseMime = (mimeType || "").split(";")[0].toLowerCase().trim();
  const ext = MIME_TO_EXT[baseMime] || "webm";
  return `recording.${ext}`;
};

export const submitPractice = async (prompt, audioBlob, durationSeconds) => {
  const formData = new FormData();

  formData.append("prompt", prompt);
  formData.append("audio", audioBlob, getAudioFilename(audioBlob?.type));
  if (durationSeconds !== undefined) {
    formData.append("durationSeconds", String(durationSeconds));
  }

  const response = await api.post("/practice/submit", formData);

  return response.data;
};

export const getPracticeHistory = async (page = 1, limit = 10) => {
  const response = await api.get("/practice/history", {
    params: { page, limit },
  });
  return response.data;
};

export const translatePracticeFeedback = async (sessionId, language) =>
  (await api.post(`/practice/${sessionId}/translate`, { language })).data.translation;

export const getPracticeSession = async (sessionId) => {
  const response = await api.get(`/practice/${sessionId}`);
  return response.data;
};

export const ratePracticeFeedback = async (sessionId, useful, reason = null) => {
  const response = await api.patch(`/practice/${sessionId}/feedback`, {
    useful,
    ...(reason ? { reason } : {}),
  });
  return response.data;
};
