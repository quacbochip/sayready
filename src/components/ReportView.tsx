"use client";

import type { ReactElement } from "react";
import Link from "next/link";

import { useReportPrint } from "@/hooks/useReportPrint";
import { CONTACT_EMAIL, TRADEMARK_DISCLAIMER } from "@/lib/legal";
import {
  getQuestionsForMode,
  type Question,
  type TestMode,
} from "@/lib/questions";
import { formatDate } from "@/lib/report-utils";
import type {
  AnswerFeedback,
  AnswerRecord,
  CriterionResult,
  Report,
} from "@/lib/types";

import { AnswersSection } from "./report/AnswersSection";
import { CoachTakeCard } from "./report/CoachTakeCard";
import { CriteriaBreakdownSection } from "./report/CriteriaBreakdownSection";
import { PracticePlanSection } from "./report/PracticePlanSection";
import { ReportBottomCta } from "./report/ReportBottomCta";
import { ReportFooterNote } from "./report/ReportFooterNote";
import { ReportHeader } from "./report/ReportHeader";
import { ReportNotice } from "./report/ReportNotice";
import { ScoreOverviewCard } from "./report/ScoreOverviewCard";
import { StrengthsSection } from "./report/StrengthsSection";
import { ReportTopActions } from "./report/ReportTopActions";
import { methodNote, noticeForReport } from "./report/report-helpers";
import type { ReportAnswerEntry } from "./report/report-types";

/** Props for the speaking report view. */
export interface ReportViewProps {
  report: Report;
  answers: AnswerRecord[];
}

/**
 * Shows the full speaking report with scores, tips, and answer notes.
 */
export function ReportView({
  report,
  answers,
}: ReportViewProps): ReactElement {
  const mode: TestMode = report.mode === "quick" ? "quick" : "full";
  const lowestAssessedKey = report.criteria
    .filter(
      (criterion): criterion is CriterionResult & { band: number } =>
        criterion.band !== null,
    )
    .sort((a, b) => a.band - b.band)[0]?.key;

  const modeQuestions =
    report.questions && report.questions.length > 0
      ? report.questions
      : getQuestionsForMode(mode);
  const answerByQuestion = new Map<string, AnswerFeedback>(
    report.answers.map((feedback) => [feedback.questionId, feedback]),
  );
  const orderedAnswers = modeQuestions
    .map((question: Question) => ({
      question,
      answer: answers.find((item) => item.questionId === question.id),
    }))
    .filter(
      (entry): entry is { question: Question; answer: AnswerRecord } =>
        Boolean(entry.answer),
    );
  const extraAnswers: ReportAnswerEntry[] = answers
    .filter(
      (answer) =>
        !modeQuestions.some((question) => question.id === answer.questionId),
    )
    .map((answer) => ({ answer }));
  const answerEntries: ReportAnswerEntry[] = [
    ...orderedAnswers,
    ...extraAnswers,
  ];

  const handlePrint = useReportPrint();
  const dateLabel = formatDate(report.createdAt);
  const modeName = mode === "quick" ? "Quick practice" : "Full mock test";
  const modeLabel = report.testTitle
    ? `${report.testTitle} · ${modeName}`
    : modeName;

  return (
    <div className="min-h-screen bg-paper">
      <main className="print-main mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-8 sm:pt-10">
        <ReportTopActions onPrint={handlePrint} />
        <ReportHeader
          source={report.source}
          modeLabel={modeLabel}
          dateLabel={dateLabel}
        />
        <section className="mt-7 grid items-stretch gap-5 lg:grid-cols-[0.82fr_1.18fr]">
          <ScoreOverviewCard report={report} mode={mode} />
          <CoachTakeCard
            report={report}
            lowestAssessedKey={lowestAssessedKey}
          />
        </section>
        <ReportNotice message={noticeForReport(report)} />
        <StrengthsSection strengths={report.strengths} />
        <CriteriaBreakdownSection
          criteria={report.criteria}
          lowestAssessedKey={lowestAssessedKey}
        />
        <PracticePlanSection tips={report.tips} />
        <AnswersSection
          entries={answerEntries}
          answerByQuestion={answerByQuestion}
        />
        <ReportFooterNote message={methodNote(report)} />
        <div className="mt-4 space-y-2 text-xs leading-relaxed text-muted/80">
          <p>{TRADEMARK_DISCLAIMER}</p>
          <p className="no-print">
            <Link
              href="/privacy"
              className="underline-offset-2 hover:text-ink hover:underline"
            >
              Privacy Policy
            </Link>{" "}
            ·{" "}
            <Link
              href="/terms"
              className="underline-offset-2 hover:text-ink hover:underline"
            >
              Terms of Use
            </Link>{" "}
            ·{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="underline-offset-2 hover:text-ink hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
        </div>
        <ReportBottomCta />
      </main>
    </div>
  );
}
