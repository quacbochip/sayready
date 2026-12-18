import type { ReactElement } from "react";
import { ChevronDown, MessageCircle, Mic, Type } from "lucide-react";

import { PART_META } from "@/lib/questions";
import { formatBand, formatTime } from "@/lib/report-utils";
import type { AnswerFeedback } from "@/lib/types";

import type { ReportAnswerEntry } from "./report-types";

/** Props for the answer-by-answer section. */
export interface AnswersSectionProps {
  entries: ReportAnswerEntry[];
  answerByQuestion: ReadonlyMap<string, AnswerFeedback>;
}

/**
 * Shows collapsible transcript and feedback for each answer.
 */
export function AnswersSection({
  entries,
  answerByQuestion,
}: AnswersSectionProps): ReactElement {
  return (
    <section className="mt-12">
      <div className="flex items-center gap-3">
        <span aria-hidden className="h-px w-8 bg-accent" />
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
          Answer by answer
        </p>
      </div>
      <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <h2 className="font-display text-3xl font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-4xl">
          Your answers, one by one.
        </h2>
        <p className="max-w-sm text-sm leading-relaxed text-muted">
          Open an answer to see the transcript we scored and a note from your
          coach.
        </p>
      </div>

      <div className="mt-7 space-y-3">
        {entries.map((entry, index) => {
          const { question, answer } = entry;
          const feedback = answerByQuestion.get(answer.questionId);
          const part = question?.part ?? 1;
          const topic = question?.topic ?? "Speaking answer";
          const prompt = question?.prompt ?? "Your answer";
          return (
            <details
              key={answer.questionId}
              data-answer-details
              className="print-card group rounded-[1.5rem] bg-cream ring-1 ring-line open:ring-ink/15"
            >
              <summary className="flex cursor-pointer list-none flex-wrap items-center gap-4 rounded-[1.5rem] p-5 sm:flex-nowrap sm:gap-5 sm:p-6">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-paper sm:h-10 sm:w-10">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                    {PART_META[part].label} · {topic}
                  </p>
                  <p className="mt-1 font-medium leading-snug text-ink sm:text-[17px]">
                    {prompt}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  {feedback ? (
                    <span className="rounded-full bg-paper px-3 py-1.5 text-xs font-bold text-ink ring-1 ring-line">
                      Band {formatBand(feedback.band)}
                    </span>
                  ) : null}
                  <ChevronDown
                    size={18}
                    className="text-muted transition-transform group-open:rotate-180"
                    aria-hidden
                  />
                </div>
              </summary>
              <div className="border-t border-line px-5 pb-6 pt-5 sm:px-6 sm:pl-[5.25rem]">
                {feedback ? (
                  <div className="space-y-3">
                    <p className="flex items-start gap-2.5 text-sm leading-relaxed text-ink/80">
                      <MessageCircle
                        size={16}
                        className="mt-0.5 shrink-0 text-accent"
                        aria-hidden
                      />
                      <span>{feedback.note}</span>
                    </p>
                    {feedback.upgrade ? (
                      <div className="rounded-xl bg-paper p-3.5 text-sm leading-relaxed text-ink/75 ring-1 ring-line">
                        <span className="font-semibold text-ink">
                          Try saying:
                        </span>{" "}
                        <span className="italic">
                          &ldquo;{feedback.upgrade}&rdquo;
                        </span>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                <div className="mt-4">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                    <span>What we scored</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-paper px-2.5 py-1 font-semibold normal-case tracking-normal text-ink/60 ring-1 ring-line">
                      {answer.source === "voice" ? (
                        <>
                          <Mic size={11} aria-hidden />
                          Spoken · {formatTime(answer.durationSec)} ·{" "}
                          {answer.stt === "deepgram"
                            ? "AI transcript"
                            : "browser transcript"}
                        </>
                      ) : (
                        <>
                          <Type size={11} aria-hidden />
                          Typed answer
                        </>
                      )}
                    </span>
                  </div>
                  <blockquote className="mt-2.5 rounded-2xl bg-paper p-4 text-[15px] leading-relaxed text-ink/80 ring-1 ring-line">
                    &ldquo;{answer.transcript}&rdquo;
                  </blockquote>
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
