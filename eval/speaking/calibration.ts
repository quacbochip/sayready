// Calibration accuracy check: compares scorer predictions with human bands.
// Pure module: no network, no database, no AI calls.

import { averageBand, cefrForBand } from "@/lib/report-utils";
import type { CriterionKey } from "@/lib/types";

import { CASE_CRITERIA, type SpeakingCase } from "./case-schema";

/** Accuracy targets from docs/speaking-scoring-review.md. */
export const CALIBRATION_TARGETS = {
  /** Minimum number of teacher-labeled cases before the check can pass. */
  minLabeledCases: 30,
  overallMae: 0.75,
  criterionMae: 1.0,
  absBias: 0.5,
} as const;

/** Predicted bands for one case, from the local scorer or AI runs. */
export interface CalibrationPrediction {
  caseId: string;
  overall: number;
  criteria: Record<CriterionKey, number | null>;
}

export interface CalibrationMetric {
  n: number;
  mae: number | null;
  bias: number | null;
  pass: boolean | null;
}

export interface CalibrationCaseGap {
  caseId: string;
  predictedOverall: number;
  humanOverall: number;
  overallGap: number;
  predictedCefr: string;
  humanCefr: string;
  cefrMatch: boolean;
}

export interface CalibrationResult {
  totalCases: number;
  labeledCases: number;
  comparedCases: number;
  enoughLabels: boolean;
  targets: typeof CALIBRATION_TARGETS;
  overall: CalibrationMetric;
  criteria: Record<CriterionKey, CalibrationMetric>;
  cefr: { n: number; agree: number; share: number | null };
  largestGaps: CalibrationCaseGap[];
  passed: boolean;
  failures: string[];
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function metric(
  entries: { predicted: number; human: number }[],
  maeTarget: number,
): CalibrationMetric {
  if (entries.length === 0) {
    return { n: 0, mae: null, bias: null, pass: null };
  }
  const mae =
    entries.reduce(
      (sum, entry) => sum + Math.abs(entry.predicted - entry.human),
      0,
    ) / entries.length;
  const bias =
    entries.reduce((sum, entry) => sum + (entry.predicted - entry.human), 0) /
    entries.length;
  return {
    n: entries.length,
    mae: round2(mae),
    bias: round2(bias),
    pass: mae <= maeTarget && Math.abs(bias) <= CALIBRATION_TARGETS.absBias,
  };
}

/**
 * Compares predictions with the human bands of the cases.
 * A case counts as labeled when it has at least one human criterion band.
 * CEFR agreement compares the CEFR level of the predicted overall band with
 * the CEFR level of the human overall band.
 */
export function calibrate(
  cases: SpeakingCase[],
  predictions: CalibrationPrediction[],
): CalibrationResult {
  const byId = new Map(predictions.map((item) => [item.caseId, item]));
  const overallEntries: { predicted: number; human: number }[] = [];
  const criterionEntries: Record<
    CriterionKey,
    { predicted: number; human: number }[]
  > = {
    fluency: [],
    vocabulary: [],
    grammar: [],
    pronunciation: [],
  };
  const cefrSamples: boolean[] = [];
  const gaps: CalibrationCaseGap[] = [];
  let labeledCases = 0;

  for (const item of cases) {
    if (!item.human) continue;
    const humanValues = CASE_CRITERIA.map((key) => item.human?.[key] ?? null).filter(
      (value): value is number => value !== null,
    );
    if (humanValues.length === 0) continue;
    labeledCases += 1;

    const prediction = byId.get(item.id);
    if (!prediction) continue;
    const humanOverall = averageBand(humanValues);
    overallEntries.push({
      predicted: prediction.overall,
      human: humanOverall,
    });
    for (const key of CASE_CRITERIA) {
      const human = item.human[key];
      const predicted = prediction.criteria[key];
      if (human !== null && predicted !== null) {
        criterionEntries[key].push({ predicted, human });
      }
    }
    const predictedCefr = cefrForBand(prediction.overall);
    const humanCefr = cefrForBand(humanOverall);
    const cefrMatch = predictedCefr === humanCefr;
    cefrSamples.push(cefrMatch);
    gaps.push({
      caseId: item.id,
      predictedOverall: prediction.overall,
      humanOverall,
      overallGap: round2(Math.abs(prediction.overall - humanOverall)),
      predictedCefr,
      humanCefr,
      cefrMatch,
    });
  }

  const overall = metric(overallEntries, CALIBRATION_TARGETS.overallMae);
  const criteria = {} as Record<CriterionKey, CalibrationMetric>;
  for (const key of CASE_CRITERIA) {
    criteria[key] = metric(criterionEntries[key], CALIBRATION_TARGETS.criterionMae);
  }
  const agree = cefrSamples.filter(Boolean).length;
  const enoughLabels = labeledCases >= CALIBRATION_TARGETS.minLabeledCases;
  const failures: string[] = [];
  if (!enoughLabels) {
    failures.push(
      `Only ${labeledCases} of ${CALIBRATION_TARGETS.minLabeledCases} cases have human labels.`,
    );
  }
  if (enoughLabels && overallEntries.length === 0) {
    failures.push("No predictions matched the labeled cases.");
  }
  if (overall.pass === false) {
    failures.push(
      `Overall MAE ${overall.mae} or bias ${overall.bias} misses the target (MAE <= ${CALIBRATION_TARGETS.overallMae}, |bias| <= ${CALIBRATION_TARGETS.absBias}).`,
    );
  }
  for (const key of CASE_CRITERIA) {
    if (criteria[key].pass === false) {
      failures.push(
        `${key} MAE ${criteria[key].mae} or bias ${criteria[key].bias} misses the target (MAE <= ${CALIBRATION_TARGETS.criterionMae}, |bias| <= ${CALIBRATION_TARGETS.absBias}).`,
      );
    }
  }

  return {
    totalCases: cases.length,
    labeledCases,
    comparedCases: overallEntries.length,
    enoughLabels,
    targets: CALIBRATION_TARGETS,
    overall,
    criteria,
    cefr: {
      n: cefrSamples.length,
      agree,
      share: cefrSamples.length > 0 ? round2(agree / cefrSamples.length) : null,
    },
    largestGaps: gaps
      .sort((a, b) => b.overallGap - a.overallGap)
      .slice(0, 5),
    passed: failures.length === 0,
    failures,
  };
}

function signed(value: number | null): string {
  if (value === null) return "—";
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}`;
}

function metricLine(label: string, value: CalibrationMetric, maeTarget: number): string {
  if (value.n === 0) return `  ${label.padEnd(32)} no data`;
  const state = value.pass ? "PASS" : "FAIL";
  return `  ${label.padEnd(32)} n=${value.n}  MAE ${value.mae?.toFixed(2)}  bias ${signed(value.bias)}  ${state} (target MAE <= ${maeTarget.toFixed(2)}, |bias| <= ${CALIBRATION_TARGETS.absBias.toFixed(2)})`;
}

/** Formats the calibration result as lines of text for the console. */
export function formatCalibrationReport(
  result: CalibrationResult,
  sourceLabel: string,
): string {
  const lines: string[] = [];
  lines.push(`Speaking calibration check — ${sourceLabel} scorer`);
  lines.push("");
  lines.push(
    `Cases: ${result.totalCases} total, ${result.labeledCases} with human labels (need >= ${result.targets.minLabeledCases}), ${result.comparedCases} compared.`,
  );
  lines.push("");
  lines.push(metricLine("Overall", result.overall, result.targets.overallMae));
  for (const key of CASE_CRITERIA) {
    lines.push(metricLine(key, result.criteria[key], result.targets.criterionMae));
  }
  lines.push(
    `  ${"CEFR agreement".padEnd(32)} ${result.cefr.agree} of ${result.cefr.n}${result.cefr.share === null ? "" : ` (${Math.round(result.cefr.share * 100)}%)`}`,
  );
  lines.push("");
  lines.push(`Targets: ${result.passed ? "PASS" : "FAIL"}`);
  for (const failure of result.failures) lines.push(`  - ${failure}`);
  if (result.largestGaps.length > 0) {
    lines.push("");
    lines.push("Largest overall gaps");
    for (const gap of result.largestGaps) {
      lines.push(
        `  ${gap.caseId}: predicted ${gap.predictedOverall.toFixed(1)} (${gap.predictedCefr}) vs human ${gap.humanOverall.toFixed(1)} (${gap.humanCefr}), gap ${gap.overallGap.toFixed(2)}`,
      );
    }
  }
  return lines.join("\n");
}
