import "server-only";

import type { Lang } from "@/lib/i18n";
import type { TestMode } from "@/lib/questions";
import { buildPracticeReport, type ReportTestContext } from "@/lib/scoring";
import type { AnswerRecord, Report } from "@/lib/types";

import { normalizeAiReport } from "./assessment-normalizer";
import {
  RESPONSE_SCHEMA,
  buildPayload,
  systemPromptFor,
} from "./assessment-prompt";
import { requestAssessment } from "./baseten-client";

export {
  diagnoseBaseten,
  isAiScoringConfigured,
} from "./baseten-client";

function getErrorStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null || !("status" in error)) {
    return undefined;
  }
  const status = (error as { status?: unknown }).status;
  return typeof status === "number" ? status : undefined;
}

/**
 * Scores a test attempt with the configured Baseten model.
 * Retries once with JSON object mode when a provider rejects the JSON schema.
 */
export async function assessWithAi(
  mode: TestMode,
  answers: AnswerRecord[],
  context: ReportTestContext = {},
): Promise<Report> {
  const local = buildPracticeReport(mode, answers, undefined, context);
  const lang: Lang = context.lang ?? "en";
  const payload = buildPayload(mode, answers, context.questions, lang);
  const systemPrompt = systemPromptFor(lang);

  let raw: unknown;
  try {
    raw = await requestAssessment(
      payload,
      {
        type: "json_schema",
        json_schema: {
          name: "ielts_speaking_assessment",
          description:
            "Estimated IELTS Speaking band scores, coaching tips and per-answer feedback.",
          strict: true,
          schema: RESPONSE_SCHEMA,
        },
      },
      systemPrompt,
    );
  } catch (error) {
    const status = getErrorStatus(error);
    if (status === 400 || status === 422) {
      raw = await requestAssessment(
        payload,
        { type: "json_object" },
        systemPrompt,
      );
    } else {
      throw error;
    }
  }

  return normalizeAiReport(raw, mode, answers, local);
}
