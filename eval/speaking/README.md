# Speaking evaluation harness

Phase 1 harness core and Phase 3 AI evaluation mode for the speaking scoring
accuracy work. The default mode makes no AI call, no network call, and no
database call. The `--ai` mode calls the existing AI scorer directly and
bypasses the app rate limits, Turnstile and database.

## Commands

```bash
bun test                                      # all tests, mocked providers only
bun run eval:speaking                         # local scores for every case
bun scripts/speaking-eval.ts --case <id>      # one case
bun scripts/speaking-eval.ts --verbose        # also print answer notes

# Calibration: apply teacher CSV labels, then check accuracy
bun run eval:speaking:labels --csv eval/speaking/labeling-template.csv --dry-run
bun run eval:speaking:labels --csv eval/speaking/labeling-template.csv
bun run eval:speaking:calibrate
bun run eval:speaking:calibrate --check
bun run eval:speaking:calibrate --ai eval/speaking/results/ai-runs.json

# Phase 3 AI mode: 3 runs per case, records provider, model, latency, fallback
bun scripts/speaking-eval.ts --ai --mock      # fake local provider, no network
bun scripts/speaking-eval.ts --ai             # real provider (needs API keys)
```

AI mode options:

- `--runs <n>`: runs per case. Default is 3.
- `--mock`: use the local fake provider. It needs no API keys and makes no
  network call. It removes any provider keys for that process.
- `--out <file>`: path for the results JSON. Default is
  `eval/speaking/results/ai-runs.json` (ignored by git).

AI mode calls `assessWithAiDetailed` from `src/lib/ai/index.ts`. It does not
call `generateAssessmentReport`, so the app rate limits, Turnstile check and
database are not used. On a provider error it falls back to the local practice
report, the same way the app service does, and records `fallback:
"local_practice"` with the error text.

Each run record has `caseId`, `run`, `source` (`"ai"` or `"practice"`),
`provider`, `model`, `latencyMs`, `fallback`, `overall`, `criteria` bands and
`error`. Fallback values: `none`, `json_object` (schema retry),
`next_provider` (earlier provider failed), `json_object+next_provider`
(both), and `local_practice` (no AI report). Results JSON stores case ids,
human bands, run records and the summary. It stores no transcripts and no API
keys.

The summary prints the review targets: valid AI reports >= 90%, overall MAE <=
0.75, per-criterion MAE <= 1.00, |bias| <= 0.50, and overall 3-run range <= 0.50
on >= 80% of cases. Pronunciation may need a wider target. Error metrics need
human labels from Phase 2. Do not send results or case data to PostHog.

Tests for this mode use a mocked provider (`eval/speaking/mock-provider.ts` and
injected scorers). Run them with `bun test`. Do not run the real AI until the
labeled golden cases exist.

## Case format

One JSON file per case in `eval/speaking/cases/`:

- `id`: lowercase letters, numbers, dashes or underscores.
- `title`: short description.
- `mode`: `"full"` or `"quick"`.
- `lang`: `"en"` or `"vi"`, default `"en"`.
- `testId`: must be `"default"` in Phase 1 (built-in test only).
- `notes`: optional text.
- `rater`: optional name of the person who gave human bands.
- `human`: `null` or `{ "fluency": 6.0, "vocabulary": 6.0, "grammar": 6.0, "pronunciation": 6.0 }`.
  Each value may be a half band from 0 to 9 or `null` when not rated.
- `answers`: one answer per question of the chosen mode, with `questionId`,
  `transcript`, `durationSec`, `source` (`"voice"` or `"typed"`), `stt`
  (`"deepgram"`, `"browser"`, `"typed"` or `"manual"`), and `confidence`
  (0 to 1 or `null`). Typed answers need `source: "typed"`, `stt: "typed"`,
  `durationSec: 0`, and `confidence: null`.

Human overall band is computed from the non-null human criteria with the same
`averageBand` rule the report uses.

## Phase 2 drafts

- `phase2-case-list.md`: planned 20-case golden set and coverage check.
- `teacher-labeling-sheet.md`: short instructions for the rater.
- `labeling-template.csv`: blank CSV for the rater's bands and reasons.
- `youtube-candidates.md`: public YouTube mock tests by claimed band, with
  limits on using them.
- `audio-guide.md`: how to record and keep private audio for the spoken cases
  so the rater can give pronunciation bands. Check the folder with
  `bun run eval:speaking:audio --dir <path>` (file names only, no network).

## Files

- `ai-eval.ts`: Phase 3 run loop, fallback labels and summary metrics.
- `labels.ts`: teacher CSV parser and label apply rules.
- `calibration.ts`: MAE, bias, CEFR agreement and target check.
- `mock-provider.ts`: local fake chat-completions provider for tests and
  `--mock`.

The 30 calibration case files are built in `cases/` (`p2-01` to `p2-20`
and `p3-01` to `p3-10`). Human bands stay `null` until a rater fills them.
Use `bun run eval:speaking:labels` to copy the CSV bands into the files, and
`bun run eval:speaking:calibrate` to measure MAE, bias, CEFR agreement and
the target pass/fail. See `docs/speaking-calibration.md` for the workflow.

## Rules

- Use original or anonymized answers only. Do not put real user data here.
- Starter cases under `cases/starter-*.json` are unlabeled smoke cases.
  Labeled golden cases come in Phase 2.
- Do not send transcripts, case data, or results to PostHog.
- Keep the local fallback testable alongside the AI path.
