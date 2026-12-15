import transcribeWithGroq from "./providers/groq.provider.js";

// speechToTextService is the single entry point the rest of the application
// talks to. The active provider is chosen here so swapping Whisper-compatible
// providers (Groq -> OpenAI -> a local model, etc.) never requires touching
// controllers or routes — only this file's provider map.

const PROVIDERS = {
  groq: transcribeWithGroq,
};

export const transcribeAudio = async (
  audioBuffer,
  mimetype,
  originalName,
  options = {}
) => {
  const activeProvider = process.env.STT_PROVIDER || "groq";
  const provider = PROVIDERS[activeProvider];

  if (!provider) {
    throw new Error(
      `Unknown speech-to-text provider configured: ${activeProvider}`
    );
  }

  return provider(audioBuffer, mimetype, originalName, options);
};
