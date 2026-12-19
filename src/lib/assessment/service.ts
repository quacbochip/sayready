import "server-only";

import {
  assessWithAi,
  diagnoseBaseten,
  isAiScoringConfigured,
} from "@/lib/ai";
import type { TestMode } from "@/lib/questions";
import {
  consumeLimit,
  monthlyAiCallCap,
} from "@/lib/rate-limit";
import {
  buildPracticeReport,
  type ReportTestContext,
} from "@/lib/scoring";
import type { AnswerRecord, Report } from "@/lib/types";

/** Dependencies used to choose and run the scoring provider. */
export interface AssessmentDependencies {
  isAiConfigured: () => boolean;
  assessWithAi: (
    mode: TestMode,
    answers: AnswerRecord[],
    context?: ReportTestContext,
  ) => Promise<Report>;
  buildPracticeReport: (
    mode: TestMode,
    answers: AnswerRecord[],
    notice?: string,
    context?: ReportTestContext,
  ) => Report;
}

const defaultDependencies: AssessmentDependencies = {
  isAiConfigured: isAiScoringConfigured,
  assessWithAi,
  buildPracticeReport,
};

let lastAiError = "";

/** Temporary diagnostics: last AI scoring error for the response header. */
export function getLastAiError(): string {
  return lastAiError;
}

/**
 * Generates a report with AI scoring when configured.
 * Falls back to the practice estimator with a notice when AI scoring fails.
 */
export async function generateAssessmentReport(
  mode: TestMode,
  answers: AnswerRecord[],
  context: ReportTestContext = {},
  dependencies: AssessmentDependencies = defaultDependencies,
): Promise<Report> {
  const vi = context.lang === "vi";
  if (!dependencies.isAiConfigured()) {
    return dependencies.buildPracticeReport(mode, answers, undefined, context);
  }

  // Hard monthly cap so a bug or bot wave cannot run up the AI bill.
  const cap = monthlyAiCallCap();
  const usage = await consumeLimit("ai-monthly", "global", cap);
  if (!usage.allowed) {
    console.warn(`AI monthly call cap reached (${cap}). Using the practice estimator.`);
    return dependencies.buildPracticeReport(
      mode,
      answers,
      vi
        ? "AI chấm điểm đang tạm dừng vì đã hết lượt trong tháng. Báo cáo này dùng cách ước lượng luyện tập. Câu trả lời của bạn vẫn được chấm theo 4 tiêu chí."
        : "AI scoring is paused because the monthly limit was reached. This report uses our practice estimator. Your answers are still scored on the four criteria.",
      context,
    );
  }
  if (usage.remaining <= Math.max(1, Math.ceil(cap * 0.1))) {
    console.warn(
      `AI monthly call cap is nearly reached: ${usage.used}/${usage.limit} calls used.`,
    );
  }

  try {
    lastAiError = "";
    return await dependencies.assessWithAi(mode, answers, context);
  } catch (error) {
    const name = error instanceof Error ? error.name : "UnknownError";
    const message =
      error instanceof Error ? error.message.slice(0, 200) : "Unknown error";
    console.error(
      `AI assessment failed; using the practice estimator. ${name}: ${message}`,
    );
    lastAiError = `${name}: ${message}`;
    lastAiError += ` | ${await diagnoseBaseten()}`;
    return dependencies.buildPracticeReport(
      mode,
      answers,
      vi
        ? "Vừa rồi AI chấm điểm không khả dụng, nên báo cáo này dùng cách ước lượng luyện tập. Câu trả lời của bạn vẫn được chấm theo 4 tiêu chí."
        : "AI scoring was unavailable just now, so this report uses our practice estimator. Your answers are still scored on the four criteria.",
      context,
    );
  }
}
