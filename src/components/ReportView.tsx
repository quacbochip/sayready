"use client";

import { useEffect, useState, type ReactElement } from "react";
import Link from "next/link";

import { LanguageToggle } from "@/components/LanguageToggle";
import { useReportPrint } from "@/hooks/useReportPrint";
import { captureEvent } from "@/lib/analytics";
import { formatDateLang, levelLabelForBand } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import { CONTACT_EMAIL } from "@/lib/legal";
import {
  getQuestionsForMode,
  type Question,
  type TestMode,
} from "@/lib/questions";
import { formatBand } from "@/lib/report-utils";
import type {
  AnswerFeedback,
  AnswerRecord,
  CriterionKey,
  CriterionResult,
  Report,
} from "@/lib/types";

import { AnswersSection } from "./report/AnswersSection";
import { CoachTakeCard } from "./report/CoachTakeCard";
import { DictionaryProvider } from "./report/DictionaryProvider";
import { CriteriaBreakdownSection } from "./report/CriteriaBreakdownSection";
import { EmailReportCard } from "./report/EmailReportCard";
import { PracticePlanSection } from "./report/PracticePlanSection";
import { ProgressSection } from "./report/ProgressSection";
import { ReportBottomCta } from "./report/ReportBottomCta";
import { ReportFooterNote } from "./report/ReportFooterNote";
import { ReportHeader } from "./report/ReportHeader";
import { ReportNotice } from "./report/ReportNotice";
import { ReportTopActions } from "./report/ReportTopActions";
import { SavedWordsSection } from "./report/SavedWordsSection";
import { SampleConversationSection } from "./report/SampleConversationSection";
import { SaveReportPrompt } from "./report/SaveReportPrompt";
import { ScoreOverviewCard } from "./report/ScoreOverviewCard";
import { StrengthsSection } from "./report/StrengthsSection";
import { TeacherReviewCard } from "./report/TeacherReviewCard";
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
  const { lang, t } = useI18n();
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const mode: TestMode = report.mode === "quick" ? "quick" : "full";

  useEffect(() => {
    captureEvent("report_viewed", { mode });
  }, [mode]);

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

  const allTyped =
    answers.length > 0 && answers.every((answer) => answer.source === "typed");
  const handlePrint = useReportPrint();
  const dateLabel = formatDateLang(report.createdAt, lang);
  const modeName =
    mode === "quick" ? t("report.modeQuick") : t("report.modeFull");
  const modeLabel = report.testTitle
    ? `${report.testTitle} · ${modeName}`
    : modeName;

  const criterionBand = (key: CriterionKey): string => {
    const found = report.criteria.find((item) => item.key === key);
    return found ? formatBand(found.band) : "—";
  };

  const handleShare = async () => {
    setShareStatus(null);
    captureEvent("report_shared", { mode });
    const shareText = t("report.shareText", {
      band: formatBand(report.overall),
      level: levelLabelForBand(report.overall, lang),
      fluency: criterionBand("fluency"),
      vocabulary: criterionBand("vocabulary"),
      grammar: criterionBand("grammar"),
      pronunciation: criterionBand("pronunciation"),
    });
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "SayThi", text: shareText });
        return;
      } catch {
        // The user closed the share sheet, or sharing failed: fall back below.
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setShareStatus(t("report.shareCopied"));
    } catch {
      try {
        const blob = new Blob([shareText], {
          type: "text/plain;charset=utf-8",
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "saythi-score-card.txt";
        link.click();
        URL.revokeObjectURL(url);
      } catch {
        // Ignore a blocked download.
      }
      setShareStatus(t("report.shareUnavailable"));
    }
  };

  const handlePrintClick = () => {
    captureEvent("report_printed", { mode });
    handlePrint();
  };

  return (
    <DictionaryProvider>
    <div className="min-h-screen bg-paper">
      <main id="main-content" className="print-main mx-auto max-w-6xl px-5 pb-12 pt-6 sm:px-8 sm:pb-20 sm:pt-10">
        <ReportTopActions
          mode={mode}
          testId={report.testId}
          onPrint={handlePrintClick}
          onShare={() => void handleShare()}
          shareStatus={shareStatus}
        />
        <ReportHeader
          source={report.source}
          modeLabel={modeLabel}
          dateLabel={dateLabel}
          untimed={allTyped}
        />
        <section className="mt-6 grid items-stretch gap-4 sm:mt-7 sm:gap-5 lg:grid-cols-[0.82fr_1.18fr]">
          <ScoreOverviewCard report={report} mode={mode} untimed={allTyped} />
          <CoachTakeCard
            report={report}
            lowestAssessedKey={lowestAssessedKey}
          />
        </section>
        <ReportNotice message={noticeForReport(report, t, allTyped)} />
        <ProgressSection report={report} />
        <StrengthsSection strengths={report.strengths} />
        <CriteriaBreakdownSection
          criteria={report.criteria}
          lowestAssessedKey={lowestAssessedKey}
        />
        <PracticePlanSection tips={report.tips} />
        <SampleConversationSection
          overall={report.overall}
          testId={report.testId}
          mode={mode}
          questions={modeQuestions}
        />
        <AnswersSection
          entries={answerEntries}
          answerByQuestion={answerByQuestion}
        />
        <SavedWordsSection />
        <ReportFooterNote message={methodNote(report, t)} />
        <SaveReportPrompt />
        <TeacherReviewCard report={report} answers={answers} />
        <EmailReportCard report={report} />
        <div className="mt-4 space-y-2 text-xs leading-relaxed text-muted">
          <p>{t("footer.trademark")}</p>
          <p className="no-print">{t("dictionary.credit")}</p>
          <p className="no-print">
            <Link
              href="/privacy"
              className="underline-offset-2 hover:text-ink hover:underline"
            >
              {t("footer.privacy")}
            </Link>{" "}
            ·{" "}
            <Link
              href="/terms"
              className="underline-offset-2 hover:text-ink hover:underline"
            >
              {t("footer.terms")}
            </Link>{" "}
            ·{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="underline-offset-2 hover:text-ink hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
          {/* The header hides the switch on small phones, so it lives here. */}
          <div className="no-print mt-1 sm:hidden">
            <LanguageToggle />
          </div>
        </div>
        <ReportBottomCta mode={mode} testId={report.testId} />
      </main>
    </div>
    </DictionaryProvider>
  );
}
