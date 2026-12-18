import "server-only";

import { assessWithAi, isAiScoringConfigured } from "@/lib/ai";
import type { TestMode } from "@/lib/questions";
import { buildPracticeReport } from "@/lib/scoring";
import type { AnswerRecord, Report } from "@/lib/types";

/** Dependencies used to choose and run the scoring provider. */
export interface AssessmentDependencies {
  isAiConfigured: () => boolean;
  assessWithAi: (mode: TestMode, answers: AnswerRecord[]) => Promise<Report>;
  buildPracticeReport: (
    mode: TestMode,
    answers: AnswerRecord[],
    notice?: string,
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
  dependencies: AssessmentDependencies = defaultDependencies,
): Promise<Report> {
  if (!dependencies.isAiConfigured()) {
    return dependencies.buildPracticeReport(mode, answers);
  }

  try {
    return await dependencies.assessWithAi(mode, answers);
  } catch (error) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error("AI assessment failed; using the practice estimator.", name);
    return dependencies.buildPracticeReport(
      mode,
      answers,
      "AI scoring was unavailable just now, so this report uses our practice estimator. Your answers are still scored on the four criteria.",
    );
  }
}
