"use client";

import { Check } from "lucide-react";

import type { Question } from "@/lib/questions";
import { useI18n } from "@/lib/i18n/provider";

export interface TestProgressProps {
  questions: Question[];
  currentQuestion: Question;
  currentIndex: number;
  answeredCount: number;
}

/** Part title, question counter, and per-part progress bars. */
export function TestProgress({
  questions,
  currentQuestion,
  currentIndex,
  answeredCount,
}: TestProgressProps) {
  const { t } = useI18n();
  const part = currentQuestion.part;
  const partLabel = t(`run.part${part}`);
  const partTitle = t(`run.part${part}Title`);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
            {t("report.headerBadge")}
          </p>
          <h1 className="mt-1.5 font-display text-[1.9rem] font-semibold leading-tight tracking-[-0.025em] text-ink sm:text-4xl">
            {partLabel}: {partTitle}
          </h1>
        </div>
        <p className="rounded-full bg-cream px-4 py-1.5 text-sm font-semibold text-ink ring-1 ring-line">
          {t("run.partQuestion", {
            part,
            index: currentIndex + 1,
            total: questions.length,
          })}
        </p>
      </div>

      <div
        role="group"
        className="grid grid-cols-3 gap-2 sm:gap-4"
        aria-label={t("run.progressLabel")}
      >
        {([1, 2, 3] as const).map((partNumber) => {
          const partQuestions = questions.filter(
            (item) => item.part === partNumber,
          );
          const firstIndex = questions.findIndex(
            (item) => item.part === partNumber,
          );
          const lastIndex = firstIndex + partQuestions.length - 1;
          const isActive = part === partNumber;
          const isDone = answeredCount > lastIndex;
          return (
            <div
              key={partNumber}
              className={`rounded-2xl px-3 py-2.5 ring-1 transition-colors sm:px-4 sm:py-3 ${
                isActive
                  ? "bg-cream ring-ink/20 shadow-[0_12px_30px_-24px_rgba(20,38,31,0.55)]"
                  : isDone
                    ? "bg-cream/60 ring-line"
                    : "bg-transparent ring-line/80"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[10px] font-bold uppercase tracking-[0.14em] sm:text-[11px] ${
                    isActive
                      ? "text-accent"
                      : isDone
                        ? "text-ink/70"
                        : "text-muted"
                  }`}
                >
                  {t(`run.part${partNumber}`)}
                </span>
                {isDone ? (
                  <Check size={13} className="text-ink/45" aria-hidden />
                ) : isActive ? (
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
                ) : null}
              </div>
              <p
                className={`mt-0.5 hidden truncate text-xs sm:block ${
                  isActive ? "font-medium text-ink" : "text-muted"
                }`}
              >
                {t(`run.part${partNumber}Title`)}
              </p>
              <div className="mt-2 flex gap-1">
                {questions.map((item, index) => {
                  if (item.part !== partNumber) return null;
                  const done = index < currentIndex;
                  const active = index === currentIndex;
                  return (
                    <span
                      key={item.id}
                      className={`h-1 flex-1 rounded-full ${
                        done
                          ? "bg-ink/70"
                          : active
                            ? "bg-accent"
                            : "bg-line"
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <span className="sr-only" aria-live="polite">
        {t("run.progressSr", {
          part,
          index: currentIndex + 1,
          total: questions.length,
        })}
      </span>
    </div>
  );
}
