import "server-only";

import { assessWithAi, isAiScoringConfigured } from "@/lib/ai";
import { captureServerError } from "@/lib/observability";
import type { TestMode } from "@/lib/questions";
import {
  consumeLimit,
  dailyAiCallCap,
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

  // Hard daily and monthly caps so a bug or bot wave cannot run up the AI bill.
  const monthlyCap = monthlyAiCallCap();
  const dailyCap = dailyAiCallCap();
  const [monthlyUsage, dailyUsage] = await Promise.all([
    consumeLimit("ai-monthly", "global", monthlyCap),
    consumeLimit("ai-daily", "global", dailyCap),
  ]);
  if (!monthlyUsage.allowed || !dailyUsage.allowed) {
    const period = !dailyUsage.allowed ? "daily" : "monthly";
    const cap = period === "daily" ? dailyCap : monthlyCap;
    console.warn(`AI ${period} call cap reached (${cap}). Using the practice estimator.`);
    return dependencies.buildPracticeReport(
      mode,
      answers,
      vi
        ? period === "daily"
          ? "AI chấm điểm đang tạm dừng vì đã hết lượt trong ngày. Báo cáo này dùng cách ước lượng luyện tập. Câu trả lời của bạn vẫn được chấm theo 4 tiêu chí."
          : "AI chấm điểm đang tạm dừng vì đã hết lượt trong tháng. Báo cáo này dùng cách ước lượng luyện tập. Câu trả lời của bạn vẫn được chấm theo 4 tiêu chí."
        : period === "daily"
          ? "AI scoring is paused because the daily limit was reached. This report uses our practice estimator. Your answers are still scored on the four criteria."
          : "AI scoring is paused because the monthly limit was reached. This report uses our practice estimator. Your answers are still scored on the four criteria.",
      context,
    );
  }
  if (monthlyUsage.remaining <= Math.max(1, Math.ceil(monthlyCap * 0.1))) {
    console.warn(
      `AI monthly call cap is nearly reached: ${monthlyUsage.used}/${monthlyUsage.limit} calls used.`,
    );
  }
  if (dailyUsage.remaining <= Math.max(1, Math.ceil(dailyCap * 0.1))) {
    console.warn(
      `AI daily call cap is nearly reached: ${dailyUsage.used}/${dailyUsage.limit} calls used.`,
    );
  }

  try {
    return await dependencies.assessWithAi(mode, answers, context);
  } catch (error) {
    const name = error instanceof Error ? error.name : "UnknownError";
    const message =
      error instanceof Error ? error.message.slice(0, 200) : "Unknown error";
    console.error(
      `AI assessment failed; using the practice estimator. ${name}: ${message}`,
    );
    captureServerError(error, { area: "assessWithAi", mode });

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
