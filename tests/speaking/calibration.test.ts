import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import {
  CALIBRATION_TARGETS,
  calibrate,
  formatCalibrationReport,
  type CalibrationPrediction,
} from "../../eval/speaking/calibration";
import {
  validateSpeakingCase,
  type HumanBands,
  type SpeakingCase,
} from "../../eval/speaking/case-schema";
import {
  applyLabelsToCase,
  parseLabelCsv,
} from "../../eval/speaking/labels";
import starterSpoken from "../../eval/speaking/cases/starter-quick-spoken.json";

const CASES_DIR = resolve(import.meta.dir, "../../eval/speaking/cases");
const HEADER =
  "case_id,mode,answer_type,feedback_lang,rater,date,fluency,vocabulary,grammar,pronunciation,reason_fluency,reason_vocabulary,reason_grammar,reason_pronunciation,notes";

function baseCase(): SpeakingCase {
  const result = validateSpeakingCase(starterSpoken);
  if (!result.ok) throw new Error(result.errors.join("; "));
  return result.value;
}

function caseWith(
  id: string,
  human: HumanBands | null,
): SpeakingCase {
  return { ...baseCase(), id, human };
}

function flatPrediction(
  caseId: string,
  band: number,
  pronunciation: number | null = band,
): CalibrationPrediction {
  return {
    caseId,
    overall: band,
    criteria: {
      fluency: band,
      vocabulary: band,
      grammar: band,
      pronunciation,
    },
  };
}

describe("golden calibration set", () => {
  test("has at least 30 valid cases with unique ids", () => {
    const files = readdirSync(CASES_DIR)
      .filter((name) => /^p[23]-.*\.json$/.test(name))
      .sort();
    expect(files.length).toBeGreaterThanOrEqual(CALIBRATION_TARGETS.minLabeledCases);
    const ids = new Set<string>();
    for (const file of files) {
      const parsed: unknown = JSON.parse(readFileSync(join(CASES_DIR, file), "utf8"));
      const result = validateSpeakingCase(parsed);
      expect(result.ok).toBe(true);
      if (!result.ok) continue;
      expect(ids.has(result.value.id)).toBe(false);
      ids.add(result.value.id);
    }
    expect(ids.size).toBe(files.length);
  });

  test("the new p3 cases cover quick and full, typed and voice, English and Vietnamese", () => {
    const files = readdirSync(CASES_DIR)
      .filter((name) => name.startsWith("p3-"))
      .sort();
    expect(files).toHaveLength(10);
    const values = files.map((file) => {
      const result = validateSpeakingCase(
        JSON.parse(readFileSync(join(CASES_DIR, file), "utf8")),
      );
      if (!result.ok) throw new Error(`${file}: ${result.errors.join("; ")}`);
      return result.value;
    });
    expect(values.some((item) => item.mode === "quick")).toBe(true);
    expect(values.some((item) => item.mode === "full")).toBe(true);
    expect(values.some((item) => item.lang === "en")).toBe(true);
    expect(values.some((item) => item.lang === "vi")).toBe(true);
    expect(values.some((item) => item.answers.every((a) => a.source === "voice"))).toBe(true);
    expect(values.some((item) => item.answers.every((a) => a.source === "typed"))).toBe(true);
    expect(
      values.some(
        (item) =>
          item.answers.some((a) => a.source === "voice") &&
          item.answers.some((a) => a.source === "typed"),
      ),
    ).toBe(true);
  });
});

describe("teacher label CSV", () => {
  test("reads labeled rows, skips blank rows and accepts decimal commas", () => {
    const csv = [
      HEADER,
      'p2-01,quick,typed,en,Alex,2026-12-26,6,5.5,5.5,N/A,"simple words, short answers",,,"typed only",',
      "p2-02,quick,voice,vi,,,,,,,,,,,",
      "p3-03,quick,voice,vi,Minh,2026-12-26,6,5,6,5.5,,,,,",
    ].join("\n");
    const parsed = parseLabelCsv(csv);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.skipped).toEqual(["p2-02"]);
    expect(parsed.rows[0].caseId).toBe("p2-01");
    expect(parsed.rows[0].rater).toBe("Alex");
    expect(parsed.rows[0].human).toEqual({
      fluency: 6,
      vocabulary: 5.5,
      grammar: 5.5,
      pronunciation: null,
    });
    expect(parsed.rows[1].human.pronunciation).toBe(5.5);
  });

  test("rejects bad bands, typed pronunciation scores and missing rater names", () => {
    const badBand = parseLabelCsv(
      [HEADER, "p2-02,quick,voice,en,Alex,2026-12-26,6.3,6,6,6,,,,,"].join("\n"),
    );
    expect(badBand.ok).toBe(false);
    if (!badBand.ok) expect(badBand.errors[0]).toContain("not a half band");

    const typedPron = parseLabelCsv(
      [HEADER, "p2-01,quick,typed,en,Alex,2026-12-26,6,6,6,6,,,,,"].join("\n"),
    );
    expect(typedPron.ok).toBe(false);
    if (!typedPron.ok) expect(typedPron.errors[0]).toContain("typed cases must use N/A");

    const noRater = parseLabelCsv(
      [HEADER, "p2-02,quick,voice,en,,2026-12-26,6,6,6,6,,,,,"].join("\n"),
    );
    expect(noRater.ok).toBe(false);
    if (!noRater.ok) expect(noRater.errors[0]).toContain("rater name");

    const duplicate = parseLabelCsv(
      [
        HEADER,
        "p2-02,quick,voice,en,Alex,2026-12-26,6,6,6,6,,,,,",
        "p2-02,quick,voice,en,Alex,2026-12-26,6.5,6,6,6,,,,,",
      ].join("\n"),
    );
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) expect(duplicate.errors[0]).toContain("more than once");
  });

  test("applying a row sets human bands and rater only", () => {
    const raw = { ...starterSpoken, id: "p3-03", human: null };
    const updated = applyLabelsToCase(raw, {
      caseId: "p3-03",
      rater: "Minh",
      date: "2026-12-26",
      human: { fluency: 6, vocabulary: 5.5, grammar: 6, pronunciation: 5.5 },
      notes: "",
    });
    expect(updated.human).toEqual({
      fluency: 6,
      vocabulary: 5.5,
      grammar: 6,
      pronunciation: 5.5,
    });
    expect(updated.rater).toBe("Minh");
    expect(Array.isArray(updated.answers)).toBe(true);
    expect(raw.human).toBeNull();
  });
});

describe("calibration accuracy check", () => {
  const human6: HumanBands = {
    fluency: 6,
    vocabulary: 6,
    grammar: 6,
    pronunciation: 6,
  };

  test("passes with 30 labels when predictions match the human bands", () => {
    const cases = Array.from({ length: 30 }, (_, index) =>
      caseWith(`c${index}`, human6),
    );
    const predictions = cases.map((item) => flatPrediction(item.id, 6));
    const result = calibrate(cases, predictions);
    expect(result.enoughLabels).toBe(true);
    expect(result.labeledCases).toBe(30);
    expect(result.comparedCases).toBe(30);
    expect(result.overall).toEqual({ n: 30, mae: 0, bias: 0, pass: true });
    expect(result.criteria.pronunciation).toEqual({
      n: 30,
      mae: 0,
      bias: 0,
      pass: true,
    });
    expect(result.cefr).toEqual({ n: 30, agree: 30, share: 1 });
    expect(result.passed).toBe(true);
    expect(result.failures).toEqual([]);
    expect(formatCalibrationReport(result, "local practice")).toContain("Targets: PASS");
  });

  test("fails when fewer than 30 cases have labels", () => {
    const cases = Array.from({ length: 5 }, (_, index) =>
      caseWith(`c${index}`, human6),
    );
    const result = calibrate(
      cases,
      cases.map((item) => flatPrediction(item.id, 6)),
    );
    expect(result.enoughLabels).toBe(false);
    expect(result.passed).toBe(false);
    expect(result.failures.join(" ")).toContain("Only 5 of 30");
  });

  test("reports MAE, bias and CEFR agreement against the targets", () => {
    const cases = Array.from({ length: 30 }, (_, index) =>
      caseWith(`c${index}`, human6),
    );
    // Predicted overall 4.0 (CEFR B1) against human 6.0 (CEFR B2): gap 2.
    const predictions = cases.map((item) => flatPrediction(item.id, 4));
    const result = calibrate(cases, predictions);
    expect(result.overall.n).toBe(30);
    expect(result.overall.mae).toBe(2);
    expect(result.overall.bias).toBe(-2);
    expect(result.overall.pass).toBe(false);
    expect(result.cefr).toEqual({ n: 30, agree: 0, share: 0 });
    expect(result.passed).toBe(false);
    expect(result.failures.join(" ")).toContain("Overall MAE 2");
    expect(result.largestGaps[0].predictedCefr).toBe("B1");
    expect(result.largestGaps[0].humanCefr).toBe("B2");
    expect(formatCalibrationReport(result, "local practice")).toContain("Targets: FAIL");
  });

  test("uses the same overall average rule as the report", () => {
    const human: HumanBands = {
      fluency: 7,
      vocabulary: 6,
      grammar: 6,
      pronunciation: null,
    };
    const cases = [caseWith("typed", human)];
    const result = calibrate(cases, [
      {
        caseId: "typed",
        overall: 6.5,
        criteria: { fluency: 7, vocabulary: 6, grammar: 6, pronunciation: null },
      },
    ]);
    // (7 + 6 + 6) / 3 = 6.33, rounded to the nearest 0.5 = 6.5.
    expect(result.comparedCases).toBe(1);
    expect(result.overall.mae).toBe(0);
    expect(result.criteria.pronunciation.n).toBe(0);
    expect(result.criteria.pronunciation.pass).toBeNull();
    expect(result.cefr.agree).toBe(1);
  });
});
