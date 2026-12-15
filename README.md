# SpeakForge AI

AI-assisted speaking practice application. This repository is the consolidated V1 codebase extracted from the newer `SpeakForge-AI/` implementation in the supplied archive.

> **Important:** A file being present does not mean its feature has been tested or is working. Google Login has been reported as not working correctly and remains a verification/fix item. The end-to-end audio and AI flow also needs real environment credentials and testing.

## Project structure

```text
SpeakForge-AI/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── data/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   │   ├── aiEvaluation/
│   │   │   └── speechToText/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── docs/
│   └── 01-Vision.md ... 09-Deployment.md
├── V1_SETUP.md
├── README.md
└── .gitignore
```

There is one frontend, one backend, and one copy of the project documentation. The old root-level scaffold and the nested duplicate have been consolidated.

## Current implementation snapshot

The codebase currently contains:
- React + Vite frontend.
- Express + MongoDB backend.
- Google OAuth client integration and backend ID-token verification code.
- Practice prompt selection and browser audio-recording code.
- Groq-based speech-to-text provider.
- Gemini-based transcript evaluation provider.
- Practice session persistence, dashboard summary endpoint, and contact form endpoint.

These are **implementation notes, not a claim that all flows work**. Google Login is not yet confirmed working. Audio recording, transcription, and AI evaluation also require end-to-end verification with valid credentials and a supported browser.

## Actual stack in this codebase

- Frontend: React 19, Vite, Axios, `@react-oauth/google`, CSS.
- Backend: Node.js 18+, Express 5, Mongoose, MongoDB, JWT, Multer.
- Speech-to-text: Groq Whisper-compatible API.
- Transcript evaluation: Google Gemini API.

The current implementation does not use React Router, Tailwind, or OpenAI Whisper/GPT, despite references to those technologies in older planning documents.

## Run locally

Read **[V1_SETUP.md](./V1_SETUP.md)** for the detailed setup and environment-variable instructions.

Quick outline:

1. Install backend dependencies in `backend/` with `npm install`.
2. Copy `backend/.env.example` to `backend/.env` and fill in the required credentials.
3. Start the backend with `npm run dev`.
4. Install frontend dependencies in `frontend/` with `npm install`.
5. Copy `frontend/.env.example` to `frontend/.env` and fill in the API URL and Google Client ID.
6. Start the frontend with `npm run dev`.

Do not share real `.env` files or commit them to Git.

## Known V1 scope gaps

The current code does not yet provide a complete personal progress/history product. In particular, the older product specification includes features such as speaking-session history, personal progress analytics, and daily streaks that are not implemented in this V1 code snapshot. See `V1_SETUP.md` for the implementation decisions and current API surface.

## Security note

Only `.env.example` templates are included in this clean package. Add your own local `.env` files after extracting it. Never put API keys, database URIs, OAuth secrets, or JWT secrets into a ZIP shared with others.
