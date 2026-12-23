# Speaking scoring harness — what it is and its status

This file explains each part of the speaking evaluation harness and its current
status. The harness is the local test tool for speaking-score accuracy.
It runs practice cases and compares the app score with human teacher bands.

Nothing in this work is committed yet. The local work sits on top of `main`
at commit `cc9806d`.

## Status at a glance

| Part | File(s) | Status |
| --- | --- | --- |
| Phase 0 review notes | `docs/speaking-scoring-review.md` | Done |
| Case format and validator | `eval/speaking/case-schema.ts` | Done, tested |
| 20 golden case files | `eval/speaking/cases/p2-*.json` | Built, not labeled |
| 2 starter smoke cases | `eval/speaking/cases/starter-*.json` | Done, unlabeled |
| Local scorer mode | `scripts/speaking-eval.ts` | Done, tested |
| AI evaluation core | `eval/speaking/ai-eval.ts` | Done, tested with a fake provider |
| Fake provider | `eval/speaking/mock-provider.ts` | Done, no network |
| AI mode CLI | `scripts/speaking-eval.ts --ai` | Works with `--mock`; real AI not run yet |
| App code hook for AI mode | `src/lib/ai/baseten-client.ts`, `src/lib/ai/index.ts` | Done, app behavior unchanged |
| Tests | `tests/speaking/*.test.ts` | 45 pass, 0 fail |
| Rater documents | `teacher-labeling-sheet.md`, `labeling-template.csv`, `phase2-case-list.md`, `youtube-candidates.md` | Ready; no bands yet |
| Private audio plan and check | `eval/speaking/audio-guide.md`, `eval/speaking/audio-check.ts`, `scripts/speaking-audio-check.ts` | Check done; audio not recorded |
| Harness guide | `eval/speaking/README.md` | Done |

## What "status" means here

- **Done**: the file works and a test or command checked it.
- **Built, not labeled**: the case files are ready, but `human` is `null` in
  all of them. The harness cannot measure accuracy until a teacher fills the
  human bands.
- **Tested with a fake provider**: the AI path was checked only with a local
  fake provider. No real AI call has been made for this work.
- **Pending**: it needs input from you or the teacher, such as labels, audio,
  or API keys.

## 1. Phase 0 review notes

**File:** `docs/speaking-scoring-review.md`

This is the starting review of the speaking scoring in the app. It lists
findings F1 to F13 and gives target thresholds for Phase 3. It sets the
acceptance numbers the harness checks against:

- Valid AI reports: 90% or more.
- Overall mean absolute error (MAE): 0.75 or less. MAE is the average gap
  between the app band and the human band.
- Per-criterion MAE: 1.00 or less.
- Absolute average bias: 0.50 or less. Bias is the average signed gap; a
  positive bias means the app scores too high.
- Overall 3-run range: 0.50 or less on at least 80% of cases. This checks
  stability: the same case should not jump between runs.

**Status:** Done. It is a note file. The targets are printed by the AI summary.

## 2. Case format and validator

**File:** `eval/speaking/case-schema.ts`
**Tests:** `tests/speaking/case-schema.test.ts`

A case is one JSON file with one practice speaking test. It holds what the
app would receive: each answer's transcript, duration, input source, speech
provider and confidence. It also holds the human bands when they exist.

The validator checks every case before the harness uses it:

- `id`: lowercase letters, numbers, dashes or underscores.
- `title`: required text.
- `mode`: `"full"` (7 answers) or `"quick"` (3 answers).
- `lang`: `"en"` or `"vi"`. This is only the report language, not the spoken
  language. All answers are in English.
- `testId`: must be `"default"`. Custom admin tests are not supported yet.
- `notes`: optional text. Keep it free of planned bands for the rater.
- `rater`: optional name of the person who gave the human bands.
- `human`: `null`, or an object with the four criteria
  (`fluency`, `vocabulary`, `grammar`, `pronunciation`). Each value is a half
  band from 0 to 9, or `null` when not rated.
- `answers`: one answer for every question of the mode, each with:
  - `questionId`
  - `transcript` (not empty)
  - `source`: `"voice"` or `"typed"`
  - `stt`: `"deepgram"`, `"browser"`, `"manual"` or `"typed"`
  - `durationSec`: 0 to 180; must be 0 for typed
  - `confidence`: 0 to 1, or `null`; must be `null` for typed

The validator also returns the answers in test order, so the runner feeds the
same order to the scorer as the app does.

**Limit:** only the built-in default test works. Custom admin tests and
YouTube question sets are not supported.

**Status:** Done. Covered by tests.

## 3. Golden case set

**Folder:** `eval/speaking/cases/`

- 20 Phase 2 cases: `p2-01` to `p2-20`.
- 2 starter smoke cases: `starter-quick-typed.json` and
  `starter-quick-spoken.json`.

The 20 Phase 2 cases cover:

- Mode: 11 quick, 9 full.
- Input: 10 voice, 8 typed, 2 mixed (p2-03, p2-15).
- Report language: 12 English, 8 Vietnamese.
- Edge cases: typed-only (pronunciation must be `null`), mixed input, short
  Part 2 answers (p2-03, p2-13), off-topic answers (p2-09), prompt injection
  text (p2-10), low speech confidence (p2-02, p2-20).

The case list is in `eval/speaking/phase2-case-list.md`. Its "Planned band"
column is only a coverage target. Do not show that column to the rater.

**Status:** Built. Every case file has `"human": null` and no `rater`. The
cases are original practice answers, not real user data. They are not
labeled. The planned bands are not human labels and are not used as labels.

## 4. Local scorer mode

**File:** `scripts/speaking-eval.ts`, default mode (no `--ai`)

This runs every case through the app's local practice scorer
(`buildPracticeReport` from `src/lib/scoring`). It makes no AI call, no
network call and no database call.

It prints one row per case: overall band, the four criteria, the report
source, and the human overall band when set. With `--verbose` it also prints
the per-answer band and note. When some cases have human bands, it prints
MAE and bias per criterion and for the overall band.

**Commands:**

```bash
bun run eval:speaking
bun scripts/speaking-eval.ts --case p2-02
bun scripts/speaking-eval.ts --verbose
```

**Status:** Done. On the 22 current cases it exits 0 and prints "0 of 22
cases labeled". The local scores are only the practice estimator; they are
not human labels.

## 5. AI evaluation core

**File:** `eval/speaking/ai-eval.ts`
**Tests:** `tests/speaking/ai-eval.test.ts`

This is the Phase 3 engine. It has no network, database or rate-limit code.
The caller gives it a scorer function, and tests give it a fake one.

Main parts:

- `DEFAULT_AI_RUNS = 3`: each case runs 3 times by default.
- `createAiCaseScorer`: calls the AI scorer for a case. On an error it
  falls back to the local practice report, the same way the app service does,
  and keeps the error text.
- `runAiEvaluation`: runs each case the given number of times and records per
  run: case id, run number, source (`"ai"` or `"practice"`), provider, model,
  latency in milliseconds, fallback label, overall band, four criteria and
  error text.
- `fallbackFor`: turns provider details into one short label:
  - `none`: normal AI report.
  - `json_object`: the first reply failed the schema, so it retried with JSON
    mode.
  - `next_provider`: an earlier provider failed, so it used the next one.
  - `json_object+next_provider`: both of the above.
  - `local_practice`: no AI report; the local practice report was used.
- `summarizeAiRuns`: makes the summary:
  - valid rate: share of runs with an AI report (`source: "ai"`).
  - per case: mean overall band, range between runs, mean latency, providers,
    models and fallbacks.
  - overall and per-criterion MAE and bias, using human bands when present.
  - stability: share of cases with at least 2 valid runs whose overall range
    is 0.50 or less.

A run counts as valid only when the AI made the report. A `json_object` or
`next_provider` fallback is still valid. A `local_practice` run is not valid.

**Status:** Done and tested with a fake provider. It has not run against a
real AI provider.

## 6. Fake provider

**File:** `eval/speaking/mock-provider.ts`

This is a local fake for the AI chat-completions call. It returns a fixed
reply that matches the scorer response schema. It makes no network call and
calls no AI. Tests and `--mock` use it to check the harness code path.

It can add a small delay, so tests can check that latency is recorded.

**Status:** Done.

## 7. AI mode in the runner

**File:** `scripts/speaking-eval.ts` with `--ai`

Options:

- `--ai`: use the AI scorer.
- `--runs <n>`: runs per case. Default 3.
- `--mock`: use the fake provider. It removes API keys for that process and
  replaces `fetch`. No keys and no network.
- `--out <file>`: path for the results JSON. Default is
  `eval/speaking/results/ai-runs.json`, ignored by git.
- `--case <id>`: one case.
- `--verbose`: also print the four criteria per run.

AI mode calls `assessWithAiDetailed` directly, not `generateAssessmentReport`.
So it skips the app rate limits, Turnstile and the database. This is for
local evaluation only. It does not change the live app.

If no provider key is set, `--ai` exits 1 with a clear message. Provider keys:
`GROQ_API_KEY`, `GEMINI_API_KEY` or `BASETEN_API_KEY`.

The results JSON stores the date, mode, mock flag, runs, case ids with human
bands, run records and the summary. It stores no transcripts and no API keys.

**Status:** Checked with `--ai --mock`: 6 runs (2 starter cases x 3), provider
`groq`, model `openai/gpt-oss-120b`, latency recorded, fallback `none`, exit
0. `--ai` with no keys exits 1 with the message. **Real AI baseline is
pending.** It needs API keys and the teacher labels.

## 8. App code hook

**Files:** `src/lib/ai/baseten-client.ts`, `src/lib/ai/index.ts`

These are small additions so the harness can see which provider, model and
fallback were used:

- `requestAssessmentWithMeta` in the provider client returns the report plus
  metadata (`provider`, `model`, `schemaFallback`, `providerFallback`).
  The old `requestAssessment` wraps it, so app behavior is the same.
- `assessWithAiDetailed` in `src/lib/ai/index.ts` returns the report plus
  metadata. The old `assessWithAi` wraps it.

**Status:** Done. Typecheck passes. The mocked tests check the normalizer and
the response shape.

## 9. Tests

**Folder:** `tests/speaking/`

Four test files:

- `local-scorer.test.ts`: local practice scorer and report rules.
- `ai-normalizer.test.ts`: AI reply checks and schema retry.
- `case-schema.test.ts`: case validator rules.
- `ai-eval.test.ts`: AI run loop, fallback labels and summary, all with a
  fake provider.

**Command:** `bun test`

**Status:** 45 pass, 0 fail, 308 checks. Typecheck
(`./node_modules/.bin/tsc --noEmit`) passes. All tests are mocked; no test
calls a real AI.

## 10. Rater documents

**Files:**

- `eval/speaking/teacher-labeling-sheet.md`: instructions for the teacher.
- `eval/speaking/labeling-template.csv`: blank CSV with one row per case.
  Typed-only cases have `N/A` for pronunciation.
- `eval/speaking/phase2-case-list.md`: the 20 cases, coverage and build rules.
- `eval/speaking/youtube-candidates.md`: public YouTube mock tests, with
  limits on using them.

The rater must work blind: no planned bands, no app scores, no AI scores.

**Status:** Ready. No bands are filled in. Copying agreed CSV bands into each
case file's `human` object is a manual step; the harness does not read the
CSV.

## 11. Private audio plan and check

**Files:**

- `eval/speaking/audio-guide.md`: what to record, who can record, where to
  keep it, file names, and how the rater listens.
- `eval/speaking/audio-check.ts` and `scripts/speaking-audio-check.ts`: check
  that every spoken answer has a private audio file.
- `.gitignore`: ignores `eval/speaking/private-audio/`.

The app does not save recordings, so audio must be recorded new for this set.
Only voice answers need audio: 12 cases and 56 answers. Typed answers never
get a pronunciation band. Keep the audio outside git or in the ignored
`eval/speaking/private-audio/` folder. Do not send it to PostHog.

Check command:

```bash
bun run eval:speaking:audio --dir <path>
```

The check reads file names only. It opens no audio, writes nothing and uses
no network. It exits 1 when any spoken answer has no audio.

**Status:** Check done. On the current cases it lists 12 cases and 56 spoken
answers, all missing, and exits 1. **Audio recordings are pending.** Without
audio, pronunciation labels for spoken cases stay `null`.

## 12. What the harness does not do

- It does not support custom admin tests or YouTube question sets.
- It does not call the live app path: rate limits, Turnstile and database are
  skipped in AI mode.
- It does not read the CSV. Labels are copied into case files by hand.
- It does not copy audio or check audio content.
- It does not replace human labels with planned bands or AI scores.
- It does not call real AI yet.

## Next steps in order

1. Record private audio for the 12 spoken cases, or decide to leave spoken
   pronunciation `null`. Run the audio check on the folder.
2. Give the teacher the labeling sheet, the CSV and the audio. Collect the
   human bands. One rater is the minimum; two are better.
3. Copy the bands into each case file's `human` object, then run
   `bun run eval:speaking` to confirm the cases load with labels.
4. Set an API key and run the real AI baseline:
   `bun scripts/speaking-eval.ts --ai --out eval/speaking/results/ai-baseline.json`.
5. Compare the AI scores with the human bands against the review targets.
