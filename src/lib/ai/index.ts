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
import { requestAssessmentWithMeta, type AssessmentMeta } from "./baseten-client";

export { isAiScoringConfigured } from "./baseten-client";
export type { AssessmentMeta } from "./baseten-client";

/** An AI report together with the provider details of the call that made it. */
export interface DetailedAssessment {
  report: Report;
  meta: AssessmentMeta;
}

/**
 * Scores a test attempt with the AI provider chain (Groq, Gemini, Baseten).
 * For each provider, falls back to JSON object mode when the provider rejects
 * the JSON schema. Also returns the provider, model and fallback details.
 */
export async function assessWithAiDetailed(
  mode: TestMode,
  answers: AnswerRecord[],
  context: ReportTestContext = {},
): Promise<DetailedAssessment> {
  const local = buildPracticeReport(mode, answers, undefined, context);
  const lang: Lang = context.lang ?? "en";
  const payload = buildPayload(mode, answers, context.questions, lang);
  const systemPrompt = systemPromptFor(lang);

  const { raw, meta } = await requestAssessmentWithMeta(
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

  return { report: normalizeAiReport(raw, mode, answers, local), meta };
}

/**
 * Scores a test attempt with the AI provider chain (Groq, Gemini, Baseten).
 * For each provider, falls back to JSON object mode when the provider rejects
 * the JSON schema.
 */
export async function assessWithAi(
  mode: TestMode,
  answers: AnswerRecord[],
  context: ReportTestContext = {},
): Promise<Report> {
  const { report } = await assessWithAiDetailed(mode, answers, context);
  return report;
}
