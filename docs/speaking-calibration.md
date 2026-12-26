# Speaking calibration set and accuracy check

This note explains the calibration set for speaking scores and how to check
scoring accuracy against human bands.

## Status

- Calibration cases: 30 (`p2-01` to `p2-20`, plus `p3-01` to `p3-10`).
- Human labels: **none yet**. Every case has `"human": null`.
- Accuracy numbers (MAE, bias, CEFR agreement): **not available** until a
  teacher fills the labels. We must not invent labels.
- The target is 30 to 50 labeled cases. The set has 30 cases now. Add more
  original cases later if the teacher can label them.

## What the check measures

- **MAE (mean absolute error):** the average gap between the app band and the
  teacher band. Target: overall 0.75 or less, each criterion 1.00 or less.
- **Bias:** the average signed gap (app minus teacher). Target: 0.50 or less
  in either direction.
- **CEFR agreement:** share of cases where the CEFR level of the predicted
  overall band matches the CEFR level of the teacher's overall band.
  Both use `cefrForBand` in `src/lib/report-utils.ts`.
- **Overall human band:** average of the non-null teacher criteria, rounded to
  the nearest 0.5, the same rule the report uses.

The check passes only when at least 30 cases are labeled and every target
passes. Pronunciation may need a wider limit after the first labels; decide
that with real data, not now.

## Steps

1. Give the teacher `eval/speaking/teacher-labeling-sheet.md`,
   `eval/speaking/labeling-template.csv` and the private audio for spoken
   cases.
2. The teacher fills the CSV: rater name, half-band scores, `N/A` for
   pronunciation on typed cases, and one short reason per criterion.
3. Copy the labels into the case files:

   ```bash
   bun run eval:speaking:labels --csv eval/speaking/labeling-template.csv --dry-run
   bun run eval:speaking:labels --csv eval/speaking/labeling-template.csv
   ```

   The script checks every band, rejects typed pronunciation scores and
   unknown case ids, and writes nothing when there is an error.

4. Run the accuracy check with the local practice scorer (no AI call):

   ```bash
   bun run eval:speaking:calibrate
   bun run eval:speaking:calibrate --check   # exit 1 when labels or targets fail
   ```

5. Compare the AI scorer with the same labels. Run the AI evaluation with a
   real provider key, then pass its results file to the check:

   ```bash
   bun scripts/speaking-eval.ts --ai --out eval/speaking/results/ai-runs.json
   bun run eval:speaking:calibrate --ai eval/speaking/results/ai-runs.json
   ```

   Only runs with an AI report count. Local fallback runs are ignored here
   and are shown as invalid runs by the AI evaluation summary.

Results are written to `eval/speaking/results/` (ignored by git). They hold
case ids and numbers only: no transcripts and no API keys.

## Files

- `eval/speaking/labels.ts`: CSV parser and label apply rules.
- `eval/speaking/calibration.ts`: MAE, bias, CEFR agreement and target check.
- `scripts/speaking-labels.ts`: CLI that applies CSV labels to case files.
- `scripts/speaking-calibrate.ts`: CLI that runs the accuracy check.
- `tests/speaking/calibration.test.ts`: tests for labels and the check.

## Rules

- Use original or anonymized answers only.
- A teacher or examiner labels blind: no app score, no AI score, no target
  band.
- Do not use planned bands as labels.
- Do not send case data or results to PostHog.
