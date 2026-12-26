// Reads human bands from the teacher's CSV and applies them to case files.
// Pure module: no file writes and no AI calls live here.

import {
  CASE_CRITERIA,
  type HumanBands,
} from "./case-schema";

/** One labeled case from the teacher CSV. */
export interface LabelRow {
  caseId: string;
  rater: string;
  date: string;
  human: HumanBands;
  notes: string;
}

export type LabelParseResult =
  | { ok: true; rows: LabelRow[]; skipped: string[] }
  | { ok: false; errors: string[] };

const REQUIRED_COLUMNS = [
  "case_id",
  "rater",
  "fluency",
  "vocabulary",
  "grammar",
  "pronunciation",
] as const;

/** Splits CSV text into rows of cells. Handles quoted cells and escaped quotes. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((cell) => cell.trim() !== ""));
}

type BandParse = { ok: true; value: number | null; na: boolean } | { ok: false };

function parseBandCell(raw: string): BandParse {
  const value = raw.trim();
  if (value === "") return { ok: true, value: null, na: false };
  if (/^n\/?a$/i.test(value)) return { ok: true, value: null, na: true };
  // Allow a decimal comma from spreadsheet tools, for example "6,5".
  const normalized = /^\d+,\d+$/.test(value) ? value.replace(",", ".") : value;
  const band = Number(normalized);
  if (!Number.isFinite(band) || band < 0 || band > 9) return { ok: false };
  const doubled = band * 2;
  if (Math.abs(doubled - Math.round(doubled)) > 1e-9) return { ok: false };
  return { ok: true, value: band, na: false };
}

/**
 * Parses the teacher labeling CSV. Rows with no band values are skipped,
 * so an empty template returns ok with zero rows.
 * Typed cases must use N/A for pronunciation.
 */
export function parseLabelCsv(csvText: string): LabelParseResult {
  const rows = parseCsv(csvText);
  if (rows.length === 0) {
    return { ok: false, errors: ["The CSV file is empty."] };
  }
  const header = rows[0].map((cell) => cell.trim().toLowerCase());
  const missing = REQUIRED_COLUMNS.filter((name) => !header.includes(name));
  if (missing.length > 0) {
    return {
      ok: false,
      errors: [`Missing CSV columns: ${missing.join(", ")}.`],
    };
  }
  const indexOf = (name: string) => header.indexOf(name);
  const errors: string[] = [];
  const parsed: LabelRow[] = [];
  const skipped: string[] = [];
  const seen = new Set<string>();

  for (let line = 1; line < rows.length; line += 1) {
    const cells = rows[line];
    const get = (name: string) => (cells[indexOf(name)] ?? "").trim();
    const caseId = get("case_id");
    if (!caseId) continue;

    const rawBands = CASE_CRITERIA.map((key) => ({ key, raw: get(key) }));
    if (
      rawBands.every(
        (item) => item.raw === "" || /^n\/?a$/i.test(item.raw),
      )
    ) {
      skipped.push(caseId);
      continue;
    }
    if (seen.has(caseId)) {
      errors.push(`Row ${line + 1}: case ${caseId} appears more than once.`);
      continue;
    }

    const human = {} as HumanBands;
    let rowError = false;
    for (const { key, raw } of rawBands) {
      const band = parseBandCell(raw);
      if (!band.ok) {
        errors.push(
          `Row ${line + 1} (${caseId}): ${key} "${raw}" is not a half band from 0 to 9.`,
        );
        human[key] = null;
        rowError = true;
      } else {
        human[key] = band.value;
      }
    }

    const answerType = get("answer_type").toLowerCase();
    if (answerType === "typed" && human.pronunciation !== null) {
      errors.push(
        `Row ${line + 1} (${caseId}): typed cases must use N/A for pronunciation.`,
      );
      rowError = true;
    }

    const rater = get("rater");
    if (!rater) {
      errors.push(`Row ${line + 1} (${caseId}): add the rater name.`);
      rowError = true;
    }
    if (rowError) continue;

    // A row with only N/A values has no band yet.
    if (CASE_CRITERIA.every((key) => human[key] === null)) {
      skipped.push(caseId);
      continue;
    }
    seen.add(caseId);
    parsed.push({
      caseId,
      rater,
      date: get("date"),
      human,
      notes: get("notes"),
    });
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, rows: parsed, skipped };
}

/** Returns a copy of the case file object with the human bands and rater set. */
export function applyLabelsToCase(
  raw: Record<string, unknown>,
  row: LabelRow,
): Record<string, unknown> {
  return {
    ...raw,
    human: { ...row.human },
    rater: row.rater,
  };
}
