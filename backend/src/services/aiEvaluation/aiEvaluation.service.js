import evaluateWithGemini, { translateWithGemini } from "./providers/gemini.provider.js";

// aiEvaluationService is the single entry point the rest of the application
// talks to. The active provider is chosen here so swapping AI providers
// (Gemini -> Groq -> OpenRouter, etc.) never requires touching controllers
// or routes — only this file's provider map.

const PROVIDERS = {
  gemini: evaluateWithGemini,
};

const TRANSLATORS = {
  gemini: translateWithGemini,
};

export const translateFeedback = (feedback, languageName, options = {}) => {
  const translate = TRANSLATORS[process.env.AI_EVAL_PROVIDER || "gemini"];
  if (!translate) throw new Error("The configured AI provider can't translate feedback.");
  return translate(feedback, languageName, options);
};

export const evaluateTranscript = async (transcript, prompt, options = {}) => {
  const activeProvider = process.env.AI_EVAL_PROVIDER || "gemini";
  const provider = PROVIDERS[activeProvider];

  if (!provider) {
    throw new Error(
      `Unknown AI evaluation provider configured: ${activeProvider}`
    );
  }

  return provider(transcript, prompt, options);
};
