# SpeakForge AI MVP

## AI Features

SpeakForge Version 1 uses an AI Provider Layer instead of integrating directly with a single AI provider.

The application supports multiple AI providers through a common interface.

### Initial Providers

- Google Gemini
- Groq
- OpenRouter

### Future Providers

- OpenAI
- Claude
- DeepSeek
- Local Models (Ollama / Faster Whisper)

This architecture allows AI providers to be replaced or extended without changing the application's business logic.