# SpeakForge AI — V1 Setup & Implementation Notes

> **Old notes, kept for history.** Accounts, routing, streaks, security and setup have changed since. Use [README.md](./README.md).

This document describes what was actually implemented for V1 and how to run
it. The root `README.md` and `docs/` folder describe an earlier product-design
phase (daily streaks, a Challenges collection, React Router, Tailwind, OpenAI
Whisper/GPT) — V1 intentionally does not build those; see "Deviations from
the docs" below.

---

## 1. Running the project

### Backend

```bash
cd backend
npm install
cp .env.example .env   # then fill in the values below
npm run dev
```

Required `.env` values:

| Variable | Where to get it |
|---|---|
| `MONGODB_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | Any long random string |
| `JWT_EXPIRES_IN` | e.g. `7d` |
| `GOOGLE_CLIENT_ID` | Google Cloud Console OAuth Client ID |
| `GROQ_API_KEY` | Free-tier key from console.groq.com (used for speech-to-text) |
| `GEMINI_API_KEY` | Free-tier key from Google AI Studio (used for AI evaluation) |

`STT_PROVIDER` and `AI_EVAL_PROVIDER` are already set to `groq` and `gemini`
in `.env.example` — change them (and add a matching provider file) to swap
providers without touching any controller or route.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env   # then fill in the values below
npm run dev
```

Required `.env` values:

| Variable | Value |
|---|---|
| `VITE_API_URL` | e.g. `http://localhost:5000/api` |
| `VITE_GOOGLE_CLIENT_ID` | Same Google OAuth Client ID as the backend |

---

## 2. What was added on top of the existing foundation

**Backend**
- `models/PracticeSession.js`, `models/ContactMessage.js`
- `data/practicePrompts.js` — static prompt list (see below)
- `services/speechToText/` — Groq Whisper adapter behind a swappable interface
- `services/aiEvaluation/` — Gemini adapter (structured JSON via `responseSchema`) behind a swappable interface
- `services/practice.service.js` — orchestrates STT → evaluation → save
- `controllers`/`routes` for `practice`, `dashboard`, `contact`
- `middleware/upload.middleware.js` — Multer, memory storage, type/size validated
- `User.loginCount` field, incremented on every login, for dashboard totals
- Removed a `console.log(process.env.MONGODB_URI)` secret leak in `server.js`
- `errorHandler.js` now classifies Multer/Mongoose errors as 400s instead of a generic 500

**Frontend**
- `services/api.js` — one axios instance that auto-attaches the JWT
- `services/practice.service.js`, `dashboard.service.js`, `contact.service.js`
- Pages: `Landing`, `Login` (cleaned up), `Dashboard` (now shows site-wide stats), `Practice` (MediaRecorder flow), `Result`, `Help`
- `App.jsx` rewritten as a simple page-state switch (Landing → Login → Dashboard ↔ Practice → Result, Dashboard ↔ Help)

---

## 3. Implementation decisions made without stopping to ask

These were within the spec's stated flexibility ("finalize the exact schema
during implementation") and consistent with its own rules (prefer simple
architecture, don't invent unnecessary endpoints/collections):

- **No router library added.** Navigation is a `page` state in `App.jsx`,
  extending the pattern the existing code already used to switch between
  Login/Dashboard. Adding `react-router-dom` for 6 screens with no nested
  or shareable-URL requirements would be unnecessary complexity/dependency.
- **Practice prompts are a hardcoded list**, not a database collection.
  Section 11 of the spec only requires persisting Users and practice
  results — a Challenges collection (present in the older docs) isn't
  needed for that.
- **Audio is not stored.** It's processed in memory (Multer memory storage)
  and discarded after transcription — only the transcript + evaluation are
  persisted. There's no object storage (S3, etc.) in scope for a
  zero-budget V1, and the spec doesn't ask for played-back recordings.
- **STT + evaluation happen synchronously in one request/response** for
  `POST /api/practice/submit`, rather than a submit-then-poll-status flow.
  The frontend shows a single combined "Transcribing and evaluating..."
  loading state. This keeps the API surface small (no extra status-polling
  endpoint) — acceptable for V1-scale audio clips (a spoken answer, not a
  long recording).
- **No `/api/v1` prefix.** The already-implemented `auth.routes.js` uses
  `/api/auth` (no version prefix); new routes follow that convention rather
  than the older docs' `/api/v1/...` sketch.
- **No history/list-of-past-sessions screen or endpoint.** Section 14 lists
  exactly the screens required for V1 (Login, Dashboard, Practice, Result,
  Help) and Section 13 doesn't list a history endpoint — so it wasn't built,
  even though `PracticeSession` documents are being saved and could support
  one later.

---

## 4. Evaluation JSON schema

```json
{
  "overallScore": 0,
  "clarity": 0,
  "grammar": 0,
  "vocabulary": 0,
  "fluency": 0,
  "fillerWordCount": 0,
  "fillerWords": [],
  "strengths": [],
  "weaknesses": [],
  "suggestions": [],
  "summary": ""
}
```

Scores are 0–100 integers. Gemini is constrained to this exact shape via
`responseSchema`, so the frontend never has to parse free-form AI prose.

---

## 5. API surface added

All routes below require `Authorization: Bearer <jwt>` (same `protect`
middleware as the existing foundation).

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/practice/prompt` | Returns a random practice prompt |
| POST | `/api/practice/submit` | `multipart/form-data`: `prompt` + `audio` → transcript + evaluation, saved |
| GET | `/api/dashboard/stats` | Site-wide `{ totalUsers, totalLogins }` |
| POST | `/api/contact` | Saves a Help form submission to MongoDB |

---

## 6. Not yet done / needs your input before it's production-ready

- **No real API keys are in this repo.** You'll need to add your own
  `GROQ_API_KEY` and `GEMINI_API_KEY` to `backend/.env` to actually run the
  STT/evaluation pipeline end-to-end — I don't have a way to obtain or test
  against live keys on your behalf.
- The MediaRecorder's `audio/webm` output was assumed as the recording
  format (Chrome/Firefox default); Safari records `audio/mp4` instead —
  the upload validator already allows both, and Groq's endpoint accepts
  both, but this hasn't been tested on an actual Safari browser.
- CORS is currently wide open (`cors()` with no options, inherited from the
  existing foundation) — fine for local development, but worth restricting
  to your deployed frontend origin before shipping to production.
