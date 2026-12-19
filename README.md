# SpeakForge

Daily English speaking practice. Answer one interview question out loud, then see a transcript, scores, filler words, pace and better ways to say it. For adults 18+.

## What's inside

- **Accounts:** email and password (confirmed by a 6-digit code) or Google, password reset, unique usernames, generated profile pictures, profile page.
- **Date of birth:** asked once, right after the privacy terms, and never editable. Under-18 accounts stay locked until the 18th birthday. An admin can reset a wrong date, and the dashboard wishes people on their birthday.
- **Welcome questions:** asked once, after the date of birth.
- **Profile pictures:** our own speaking characters, drawn in `components/brand/Avatar.jsx`.
- **Practice:** four levels, recording in the browser, AI feedback, streaks, progress charts, phrase bank.
- **Your data:** download everything as JSON, or delete the account.
- **Admin panel at `/admin`:** overview, help inbox with live notifications, users (Free and Pro), review approval, AI usage, activity log.

## Stack

| Part | Built with |
|---|---|
| `frontend/` | React 19, Vite, React Router, Tailwind CSS 4, Motion |
| `backend/` | Node.js, Express 5, MongoDB (Mongoose), JWT |
| Speech to text | Groq (Whisper) |
| Feedback | Google Gemini |

`docs/` holds the original planning documents. `promo-video/` holds the Remotion videos. `brand-assets/` holds the logos.

## Run it

```bash
cd backend
npm install
cp .env.example .env    # fill in the values, each one is explained in the file
npm run dev
```

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The backend will not start without `MONGODB_URI`, `JWT_SECRET`, `GOOGLE_CLIENT_ID` and `DATA_ENCRYPTION_KEY`.

- **`DATA_ENCRYPTION_KEY`** encrypts phone numbers and extra emails. Keep a safe backup. If it is lost, those fields can't be read again.
- **`SMTP_URL` and `MAIL_FROM`** send the sign-in codes. They are required when `NODE_ENV=production`. Without them in development, codes are printed in the backend terminal.
- **`ADMIN_EMAILS`** lists who can open `/admin`. Those people also need a fresh emailed code, and the admin session ends after 2 hours.

## Security rules to keep

- Never commit a `.env` file or share its values.
- Recordings are processed in memory and never saved.
- Passwords are stored only as scrypt hashes.
- Collect a personal detail only when a feature needs it, and only after consent.
- **AI limits:** set `GEMINI_DAILY_*` and `GROQ_DAILY_*` in the backend `.env` so the AI page can show how much is left. It is our own count of the last 24 hours, not the provider's.
- Admin access comes only from `ADMIN_EMAILS`. Never add an API that grants it.
