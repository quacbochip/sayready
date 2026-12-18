# SayReady

An IELTS-style speaking mock test. Answer seven timed questions across three parts by voice (or typing), then get an estimated band score on four criteria plus concrete tips to improve.

> SayReady is an independent practice tool. It is not affiliated with or endorsed by IELTS, the British Council, IDP, or Cambridge University Press & Assessment. Band scores are practice estimates, not official results.

## What it does

- **Full mock test** — Part 1 interview (3 questions), Part 2 cue card (1 minute to prepare, up to 2 minutes to speak) and Part 3 discussion (3 questions).
- **Quick practice** — one question from each part when time is short.
- **Voice answers** — timed recording with live captions where the browser supports them, audio playback, and an editable transcript before you save.
- **Typing fallback** — type instead of speaking on any question. Typed-only reports leave pronunciation as "not assessed".
- **Score report** — estimated overall band (0–9, 0.5 steps), CEFR level, four criterion scores, strengths, three practice tips with drills, and answer-by-answer notes and transcripts.
- **Saved in this browser** — your latest report is kept on this device so you can return to it from the home page. No account is needed.
- **Print or PDF** — "Download report" opens the browser print dialog with a print-friendly layout.

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4
- Deepgram (optional) for prerecorded speech-to-text
- Baseten Model APIs (optional) for AI scoring
- Browser `MediaRecorder` + SpeechRecognition (Chrome/Edge) for the no-key fallback

## Project structure

- `src/app/` — pages and thin API route handlers.
- `src/components/home/` — landing page sections.
- `src/components/test/` — test screens and answer panels. `TestExperience.tsx` owns state; child components render UI.
- `src/components/report/` — report sections. `ReportView.tsx` composes them.
- `src/lib/scoring/` — rule-based scoring pipeline, feedback copy, and report assembly.
- `src/lib/ai/` — Baseten prompt, client, and response normalizer.
- `src/lib/assessment/` and `src/lib/transcription/` — request validation and provider services.
- `src/hooks/` — microphone recorder and report print hooks.

## Getting started

```bash
bun install
bun run dev
```

Open `http://localhost:3000`.

### Optional API keys

The app works without keys: typed answers and browsers with SpeechRecognition get a practice estimate from the local estimator. Add keys for better transcription and AI scoring.

```bash
cp .env.example .env.local
```

| Variable | Purpose |
| --- | --- |
| `DEEPGRAM_API_KEY` | Server-side transcription of recorded answers. Without it, the app uses the browser's speech recognition as a fallback. |
| `BASETEN_API_KEY` | AI examiner-style scoring and personalised feedback. Without it, the practice estimator runs. |
| `BASETEN_MODEL_ID` | Optional. Defaults to `deepseek-ai/DeepSeek-V4.1-Flash-1017`. |
| `BASETEN_API_URL` | Optional. Defaults to `https://inference.baseten.co/v1`. |

Get keys from:

- Deepgram: <https://console.deepgram.com/>
- Baseten: <https://app.baseten.co/settings/api_keys>

Restart the dev server after changing `.env.local`.

If Baseten is configured but a request fails or returns invalid data, the API falls back to the practice estimator and the report shows a notice.

## How scoring works

1. **Transcription** — `/api/transcribe` sends the recording to Deepgram (`nova-3`, smart formatting, filler words kept). When Deepgram is not configured, the client uses the browser's SpeechRecognition result.
2. **Scoring** — `/api/assess` validates the answers and sends transcripts plus delivery signals (duration, words per minute, ASR word confidence, filler count) to the configured Baseten model.
3. **Practice estimator** — when AI scoring is off, a local rule-based estimator scores fluency, vocabulary, grammar and delivery from answer length, pace, linking phrases, vocabulary range, repeated errors and filler rate.
4. **Report** — overall band is the average of the available criterion scores, rounded to the nearest 0.5. Pronunciation is estimated from delivery signals, not from a full pronunciation model. Typed-only attempts do not get a pronunciation band.

Every report states whether it came from AI review or the practice estimator.

## Privacy

- Audio is sent to Deepgram only when `DEEPGRAM_API_KEY` is configured. Otherwise, browser speech recognition handles voice input.
- Transcripts are sent to Baseten only when `BASETEN_API_KEY` is configured.
- Reports are stored in `localStorage` under `sayready:v1:*`. There is no backend database and no analytics.
- Do not record other people's private information.

## Scripts

```bash
bun run dev     # start the dev server
bun run build   # production build
bun run start   # serve the production build
bun run lint    # eslint
bun x tsc --noEmit  # typecheck
```

## API routes

- `POST /api/transcribe` — multipart form with `file` (audio blob). Returns `{ transcript, confidence, durationSec }` or an error with `{ error, code }`.
- `POST /api/assess` — JSON `{ mode: "full" | "quick", answers: AnswerRecord[] }`. Returns `{ report }`.

Both routes keep API keys on the server.

## Known limits

- Browser speech recognition works best in Chrome and Edge. Other browsers need `DEEPGRAM_API_KEY` for voice transcription, or can use typing mode.
- Microphone recording needs `localhost` or HTTPS.
- AI and practice scores are estimates. They do not replace a trained human examiner.
