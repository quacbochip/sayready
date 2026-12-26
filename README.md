# SayThi

An IELTS-style speaking mock test. Answer seven timed questions across three parts by voice (or typing), then get an estimated band score on four criteria plus concrete tips to improve.

> SayThi is an independent practice tool. It is not affiliated with or endorsed by IELTS, the British Council, IDP, or Cambridge University Press & Assessment. Band scores are practice estimates, not official results.

## What it does

- **Full mock test** — Part 1 interview, Part 2 cue card (1 minute to prepare, up to 2 minutes to speak) and Part 3 discussion.
- **Quick practice** — one question from each part when time is short.
- **Many tests** — users pick a test on the setup screen. Each test is a full set of Part 1, Part 2 and Part 3 questions.
- **Admin area** — `/admin` lets you add, edit, hide and delete tests, import many tests from JSON, review teacher requests and see scoring health (failures, latency, alert state).
- **Voice answers** — timed recording with live captions where the browser supports them, audio playback, and an editable transcript before you save.
- **Typing fallback** — type instead of speaking on any question. Typed-only reports leave pronunciation as "not assessed".
- **Score report** — estimated overall band (0–9, 0.5 steps), CEFR level, four criterion scores, strengths, three practice tips with drills, and answer-by-answer notes and transcripts.
- **Saved in this browser** — your latest report is kept on this device so you can return to it from the home page. No account is needed.
- **Print or PDF** — "Download report" opens the browser print dialog with a print-friendly layout.
- **Privacy and legal pages** — Privacy Policy, Terms of Use and About pages, a trademark disclaimer, an 18+ and voice-processing consent step before the test, and a microphone disclosure before recording.

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4
- Deepgram (optional) for prerecorded speech-to-text
- Baseten Model APIs (optional) for AI scoring
- Clerk (optional) for sign-in, PostHog (optional) for product analytics, Sentry (optional) for error reports, Resend (optional) for emailing the report
- Postgres (optional) for test storage on a deployed site; local file storage in development
- Browser `MediaRecorder` + SpeechRecognition (Chrome/Edge) for the no-key fallback

## Project structure

- `src/app/` — pages and thin API route handlers.
- `src/components/home/` — landing page sections.
- `src/components/test/` — test screens and answer panels. `TestExperience.tsx` owns state; child components render UI.
- `src/components/admin/` — admin console and test editor.
- `src/lib/tests/` — test schema, validation and storage (local JSON file or Postgres).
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
| `GROQ_API_KEY` | First AI scoring provider (Groq, free tier). Also accepts the spelling `GROK_API_KEY`. |
| `GROQ_MODEL_ID` | Optional. Defaults to `openai/gpt-oss-120b`. |
| `GROQ_API_URL` | Optional. Defaults to `https://api.groq.com/openai/v1`. |
| `GROQ_REASONING_EFFORT` | Optional. Sent to Groq as `reasoning_effort`. Defaults to `low`. Leave empty to omit it. |
| `GROQ_TIMEOUT_MS` | Optional. Maximum wait for one Groq call in milliseconds. Defaults to `90000`. |
| `GEMINI_API_KEY` | Second AI scoring provider (Google Gemini, free tier). |
| `GEMINI_MODEL_ID` | Optional. Defaults to `gemini-flash-lite-latest`. |
| `GEMINI_API_URL` | Optional. Defaults to `https://generativelanguage.googleapis.com/v1beta/openai`. |
| `GEMINI_REASONING_EFFORT` | Optional. Sent to Gemini as `reasoning_effort` when set. Left out by default. |
| `GEMINI_TIMEOUT_MS` | Optional. Maximum wait for one Gemini call in milliseconds. Defaults to `120000`. |
| `BASETEN_API_KEY` | Final AI scoring fallback (Baseten, paid). Without any AI key, the practice estimator runs. |
| `BASETEN_MODEL_ID` | Optional. Defaults to `deepseek-ai/DeepSeek-V4.1-Flash-1017`. |
| `BASETEN_API_URL` | Optional. Defaults to `https://inference.baseten.co/v1`. |
| `ADMIN_PASSWORD` | Password for `/admin`. Required in production; local development uses `sayready-admin` when unset. |
| `DATABASE_URL` | Postgres connection string for test storage and shared rate-limit counters. Optional locally (tests go to `data/tests.json`). Needed to save admin changes and keep shared limits on the deployed site. |
| `HOURLY_ASSESS_LIMIT` | Optional. Scored tests per IP per hour. Defaults to `3`. |
| `DAILY_ASSESS_LIMIT` | Optional. Scored tests per IP per day. Defaults to `10`. |
| `DEVICE_DAILY_ASSESS_LIMIT` | Optional. Scored tests per browser id per day, so a new IP alone does not reset the limit. Defaults to `10`. |
| `DAILY_TRANSCRIBE_LIMIT` | Optional. Transcription requests per IP per day. Defaults to `200`. |
| `AI_DAILY_CALL_CAP` | Optional. Hard daily cap on AI scoring calls before falling back to the practice estimator. Defaults to `200`. |
| `AI_MONTHLY_CALL_CAP` | Optional. Hard monthly cap on AI scoring calls before falling back to the practice estimator. Defaults to `2000`. |
| `HOURLY_SAMPLE_LIMIT` | Optional. Sample answer requests per IP per hour. Defaults to `5`. |
| `DAILY_SAMPLE_LIMIT` | Optional. Sample answer requests per IP per day. Defaults to `15`. |
| `SAMPLE_DAILY_CALL_CAP` | Optional. Hard daily cap on AI calls that write sample answers on the report page. Defaults to `60`. Sample answers are cached per question in Postgres (`sayready_sample_answers`), so each question is written once. |
| `AI_MAX_CONCURRENCY` | Optional. How many AI scoring calls run at the same time. Other tests wait in a queue. Defaults to `10`. |
| `AI_REQUEST_TIMEOUT_MS` | Optional. Maximum wait for one Baseten scoring call in milliseconds. Defaults to `540000` (9 minutes). A timeout is not retried, because Baseten keeps a waiting request in its own queue. Fast busy or server errors (429/500/502/503/504/529 or a failed connection) are retried up to 2 times. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Optional. Cloudflare Turnstile bot protection for `POST /api/assess`, `/api/transcribe`, `/api/contact`, `/api/email-report` and `/api/sample-answers`. Both keys are needed. When blank, protection is off. Get keys at <https://dash.cloudflare.com/> → Turnstile → Add widget. Set the widget hostnames to your site domain(s). |
| `TURNSTILE_AFTER_TESTS` | Optional. Number of scored tests per browser or IP per day that pass without a Turnstile token. After that, a valid token is needed. Defaults to `3`. `0` checks every test. A token that is present is always checked. |
| `ALERT_EMAIL`, `SCORING_ALERT_WINDOW`, `SCORING_ALERT_MIN_JOBS`, `SCORING_ALERT_FAILURE_RATE`, `SCORING_ALERT_P95_MS`, `SCORING_ALERT_COOLDOWN_MS` | Optional. Scoring alerts. An alert email and a Sentry error go out when recent scoring crosses the failure-rate or p95 latency threshold. `ALERT_EMAIL` defaults to the contact inbox. Defaults: 20 jobs, at least 5 jobs, 50% failure rate, 120000 ms p95, 30 minute cooldown. Email needs `RESEND_API_KEY`. Without it, the alert goes to the server log and Sentry only. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Optional. Contact email shown in the footer, About page and legal pages. |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Optional. Enables sign-in with Clerk. Without keys the sign-in buttons are hidden and the app works as before. |
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN`, `NEXT_PUBLIC_POSTHOG_HOST` | Optional. Enables PostHog analytics (page views plus `mock_started`, `quick_started`, `question_answered`, `test_quit`, `mock_completed`, `report_viewed`, `report_shared`, `report_printed`, `report_retake_clicked`, `report_emailed`, `sign_in_clicked`, `word_clicked`, `word_saved`, `guide_viewed`, `guide_cta_clicked` and `guide_link_clicked`). Test events send only the mode, part and question count, never transcripts, question text or answers. Guide events send only the guide slug and link mode. Without a token, nothing is sent. |
| `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_DSN` | Optional. Enables Sentry error reporting in the browser and on the server. Without a DSN, nothing is sent. |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | Optional. Uploads source maps during a build. Error reporting works without them. |
| `RESEND_API_KEY`, `RESEND_FROM` | Optional. Enables the "Email me this report" form on the report page. `RESEND_FROM` must use a domain verified in Resend. Without a key the API returns `email_unavailable`. |

Get keys from:

- Deepgram: <https://console.deepgram.com/>
- Groq: <https://console.groq.com/keys>
- Google Gemini: <https://aistudio.google.com/apikey>
- Baseten: <https://app.baseten.co/settings/api_keys>

Restart the dev server after changing `.env.local`.

The scoring providers are tried in order: Groq, then Google Gemini, then Baseten. A provider is skipped when its key is blank. If a provider fails (rate limit, timeout, server error or a rejected schema), the next provider is tried. Free-tier 429 rate limits are not retried on Groq and Gemini; the test moves to the next provider. If every provider fails or returns invalid data, the API falls back to the practice estimator and the report shows a notice.

## How scoring works

1. **Transcription** — `/api/transcribe` sends the recording to Deepgram (`nova-3`, smart formatting, filler words kept). When Deepgram is not configured, the client uses the browser's SpeechRecognition result.
2. **Scoring** — `/api/assess` validates the answers and puts the test in a server queue. A limited number of AI calls run at the same time (`AI_MAX_CONCURRENCY`, default 10). Each test sends transcripts plus delivery signals (duration, words per minute, ASR word confidence, filler count) to the first configured AI provider: Groq, then Google Gemini, then Baseten. The browser checks the job until the report is ready.
3. **Practice estimator** — when AI scoring is off, a local rule-based estimator scores fluency, vocabulary, grammar and delivery from answer length, pace, linking phrases, vocabulary range, repeated errors and filler rate.
4. **Report** — overall band is the average of the available criterion scores, rounded to the nearest 0.5. Pronunciation is estimated from delivery signals, not from a full pronunciation model. Typed-only attempts do not get a pronunciation band.

Every report states whether it came from AI review or the practice estimator.

## Privacy and safety

- Typing mode records no audio.
- Live captions use the browser speech service (Chrome on-device recognition is tried first where supported). Recorded audio goes to our server for transcription; when `DEEPGRAM_API_KEY` is set, the server forwards it to Deepgram with `mip_opt_out=true` on every request. Our server handles audio in memory only, does not write it to disk and does not keep it after transcription. A temporary copy stays in the browser for playback until the answer is saved, re-recorded or the question is left.
- **Real teacher review (optional)** — the student ticks a consent box on the setup page before the test. Each saved spoken answer goes to private Backblaze B2 storage under `teacher/<browser-id>/<uuid>.<webm|mp4|ogg>` and is recorded in `sayready_teacher_uploads`. On the report page the student can enter an email and agree to share the recordings, transcripts and report with a teacher; that creates a row in `sayready_teacher_requests`. Admin opens `/admin` → **Teacher requests** to play the recordings, enter band scores and feedback, and send the result by email through Resend. Recordings are deleted 30 days after the request (checked lazily on teacher route visits and admin list loads). Limits: 30 uploads and 2 teacher requests per IP per day.
- **Teacher review API** — `POST /api/teacher/audio` (raw audio body, `x-saythi-client` header), `POST /api/teacher/requests`, `GET /api/admin/teacher-requests`, `POST /api/admin/teacher-requests/[id]`, `GET /api/admin/teacher-requests/[id]/audio/[index]` (admin sessions only, redirects to a short-lived private link). Needs `DATABASE_URL`, `RESEND_API_KEY` and the S3/B2 settings; without them the routes answer 503.
- Transcripts are sent to the configured AI scoring providers only: Groq when `GROQ_API_KEY` is set, Google Gemini when `GEMINI_API_KEY` is set, and Baseten when `BASETEN_API_KEY` is set. Waiting tests are kept in server memory only, and their answers are removed as soon as scoring starts. Queued jobs are lost if the server restarts, and the browser asks the user to try again.
- When scoring finishes, the test questions, text answers, delivery signals and report are saved in Postgres table `sayready_attempts` for admin review. Audio recordings are never saved in that table; the only saved voice copies are the optional teacher review files in private B2 storage. Both tables are created on first use when `DATABASE_URL` is set. Without `DATABASE_URL`, nothing is saved.
- Reports are stored in `localStorage` under `sayready:v1:*`.
- Server logs never include audio bytes, uploaded files or transcripts. The server handles recordings in memory only. Sentry error reports drop request bodies, so recorded answers are not sent to Sentry.
- When enabled, PostHog receives page views and the events listed above, and Sentry receives error reports. Both stay off when their env vars are blank.
- Tests are stored in `data/tests.json` locally, or in a Postgres database when `DATABASE_URL` is set.
- Users must confirm they are 18+ and agree to voice processing before starting a test. A microphone disclosure shows before each recording.
- Per-IP hourly and daily limits apply to scoring, and a daily limit applies to transcription. AI scoring has hard daily and monthly caps and falls back to the practice estimator when either is reached. Set a billing limit with your AI provider too.
- All built-in practice questions are original SayThi questions.
- Do not record other people's private information.

## Scripts

```bash
bun run dev     # start the dev server
bun run build   # production build
bun run start   # serve the production build
bun run lint    # eslint
bun x tsc --noEmit  # typecheck
```

Dictionary maintenance (Python 3, standard library only; see `scripts/dictionary/README.md`):

```bash
python scripts/dictionary/posthog_top_words.py --out clicks.json
python scripts/dictionary/add_words.py clicks.json --min-taps 3 --dry-run
python scripts/dictionary/add_words.py clicks.json --min-taps 3
```

The PostHog script reads `POSTHOG_PERSONAL_API_KEY` (and optional `POSTHOG_PROJECT_ID`) from `.env.local` or the environment. It lists tapped report words that `src/lib/dictionary/en-vi.json` does not cover. The add script pulls their IPA and Vietnamese meaning from the open Skypedia database (downloaded to `scripts/dictionary/.cache/`, git-ignored) and updates `en-vi.json`.

## API routes

- `GET /api/tests` — returns the active tests for the test page.
- `POST /api/transcribe` — multipart form with `file` (audio blob). Returns `{ transcript, confidence, durationSec }` or an error with `{ error, code }`.
- `POST /api/assess` — JSON `{ mode: "full" | "quick", testId, answers: AnswerRecord[] }`. Returns `202` with `{ jobId, status: "queued" }`.

When Cloudflare Turnstile is configured, the POST routes above require a valid turnstile token in the `x-turnstile-token` header. A missing or rejected token returns `403` with `code: "bot_check_failed"`. The browser gets the token with a hidden Turnstile widget. For `POST /api/assess`, the first `TURNSTILE_AFTER_TESTS` scored tests per browser or IP per day pass without a token; after that the token is required. A Cloudflare outage lets requests through, so real users are not blocked.
- `GET /api/assess?jobId=...` — returns `{ status, position, waiting }` while the job waits or runs, or `{ status: "done", report }` when ready.
- `GET /api/admin/attempts?limit=50` — admin only. Returns recent saved tests (questions, text answers and report) from `sayready_attempts`, newest first. Max 200.
- `GET /api/admin/scoring-health` — admin only. Returns scoring counts, failure rate, p50/p95 scoring time, alert state and queue size since the server started. Counts and times only: no answers, transcripts or audio. `/admin` → **Scoring health** shows it.
- `GET /api/history` — needs the `x-saythi-client` header with the browser's random UUID. Returns score summaries (overall and four criterion bands, max 30, newest first) for tests saved with that ID. No questions, answers or report text. The `/progress` page shows this history together with the browser's local test list.
- `POST /api/contact` — JSON `{ name, email, message, lang }` from the `/contact` page. Sends the message through Resend to `saythi@vizy-ai.com` with the sender as reply-to. Limit: 5 messages per IP per day. Needs `RESEND_API_KEY` and a verified sender domain.
- `POST /api/sample-answers` — JSON `{ prompt, part, bullets? }`. Returns `{ examples: [{ band, text }] }` for band 5, 6, 7, 8 and 9. Results are cached per question, so a question is written by AI only once. Limits: 5 requests per IP per hour, 15 per day, and a global `SAMPLE_DAILY_CALL_CAP` (60) AI calls per day. Returns `sample_failed` (502) when AI writing fails and `samples_unavailable` (503) when no AI key is set.
- `POST /api/email-report` — JSON `{ email, lang, report }`. Sends the report through Resend. Limit: 5 emails per IP per day. On a 502, `code` is one of `email_sender_domain_unverified`, `email_recipient_not_allowed`, `email_key_invalid` or `email_send_failed`; the Render log also lists the Resend domains and their status.
- `/api/admin/*` — admin login, logout, test create/update/delete and JSON import. All need the admin cookie.

Both routes keep API keys on the server. Both apply per-IP daily limits (HTTP 429 when exceeded).

## Deployment notes

- `vercel.json` sets the function region to `sin1` (Singapore).
- On the live site set `DATABASE_URL`, `ADMIN_PASSWORD` and the API keys you use. Also set `NEXT_PUBLIC_CONTACT_EMAIL` and confirm the legal pages (operator details and governing law).
- The site works without `DEEPGRAM_API_KEY`, `GROQ_API_KEY`, `GEMINI_API_KEY` or `BASETEN_API_KEY` using browser speech and the practice estimator.

### Render

- `render.yaml` defines a Node web service named `saythi` in the Singapore region.
- Build command: `npm install && npm run build`. Start command: `npm start`. `next start` uses Render's `PORT` automatically.
- Render asks for the values of `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_CONTACT_EMAIL`, `ADMIN_PASSWORD`, `DATABASE_URL`, `DEEPGRAM_API_KEY`, `GROQ_API_KEY`, `GEMINI_API_KEY` and `BASETEN_API_KEY` when you create the service. The last four are optional.
- Set `NEXT_PUBLIC_SITE_URL` with `https://`, for example `https://saythi.vizy-ai.com`. Set it and `NEXT_PUBLIC_CONTACT_EMAIL` before the first build. They are fixed at build time, so run a new deploy after you change them.
- Use a Postgres connection URL for `DATABASE_URL`. On Render Postgres, use the internal database URL. On Supabase, open Project Settings → Database → Connection string and copy the **Session pooler** URI (port 5432) or **Transaction pooler** URI (port 6543). Use the pooler host, not the direct host. Do not use the Supabase anon or service_role keys. Without `DATABASE_URL`, tests go to `data/tests.json` and are lost on each deploy.
- `vercel.json` does nothing on Render.
- The blueprint uses the free plan. Free services sleep after 15 minutes with no traffic. Use a paid plan for real users.
- The scoring queue lives in server memory. It works with the single Node process on Render. A deploy or restart clears waiting jobs; the browser shows a retry message in that case.

## Known limits

- Browser speech recognition works best in Chrome and Edge. Other browsers need `DEEPGRAM_API_KEY` for voice transcription, or can use typing mode.
- Microphone recording needs `localhost` or HTTPS.
- AI and practice scores are estimates. They do not replace a trained human examiner.
