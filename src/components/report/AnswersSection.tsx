"use client";

import { useState, type ReactElement } from "react";
import {
  BookOpen,
  ChevronDown,
  MessageCircle,
  Mic,
  Sparkles,
  Type,
} from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";
import { formatBand, formatTime } from "@/lib/report-utils";
import type { AnswerFeedback, InlineHighlight } from "@/lib/types";

import { ClickableText } from "./ClickableText";
import { SampleAnswers } from "./SampleAnswers";
import { WordLookup } from "./WordLookup";
import type { ReportAnswerEntry } from "./report-types";

interface TranscriptSegment {
  text: string;
  highlight?: InlineHighlight;
}

function splitTranscript(
  transcript: string,
  highlights: InlineHighlight[],
): TranscriptSegment[] {
  const lower = transcript.toLowerCase();
  const matches: {
    start: number;
    end: number;
    highlight: InlineHighlight;
  }[] = [];
  for (const highlight of highlights) {
    const needle = highlight.said.trim().toLowerCase();
    if (!needle) continue;
    let from = 0;
    while (from <= lower.length - needle.length) {
      const start = lower.indexOf(needle, from);
      if (start === -1) break;
      const end = start + needle.length;
      const boundaryBefore = start === 0 || !/[a-z0-9]/i.test(lower[start - 1]);
      const boundaryAfter =
        end === lower.length || !/[a-z0-9]/i.test(lower[end]);
      const overlap = matches.some(
        (match) => start < match.end && end > match.start,
      );
      if (boundaryBefore && boundaryAfter && !overlap) {
        matches.push({ start, end, highlight });
        break;
      }
      from = start + 1;
    }
  }
  matches.sort((a, b) => a.start - b.start);
  const segments: TranscriptSegment[] = [];
  let cursor = 0;
  for (const match of matches) {
    if (match.start > cursor) {
      segments.push({ text: transcript.slice(cursor, match.start) });
    }
    segments.push({
      text: transcript.slice(match.start, match.end),
      highlight: match.highlight,
    });
    cursor = match.end;
  }
  if (cursor < transcript.length) {
    segments.push({ text: transcript.slice(cursor) });
  }
  return segments;
}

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
  const { t } = useI18n();
  // Dictionary lookup is opt-in for each answer, so the report stays light.
  const [lookupAnswers, setLookupAnswers] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const toggleLookup = (questionId: string) => {
    setLookupAnswers((current) => {
      const next = new Set(current);
      if (next.has(questionId)) next.delete(questionId);
      else next.add(questionId);
      return next;
    });
  };
  return (
    <section className="mt-8 sm:mt-12">
      <div className="flex items-center gap-3">
        <span aria-hidden className="h-px w-8 bg-accent" />
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
          {t("report.answersEyebrow")}
        </p>
      </div>
      <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <h2 className="font-display text-3xl font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-4xl">
          {t("report.answersTitle")}
        </h2>
        <p className="max-w-sm text-sm leading-relaxed text-muted">
          {t("report.answersSubtitle")}
        </p>
      </div>
      <WordLookup />

      <div className="mt-6 space-y-3 sm:mt-7">
        {entries.map((entry, index) => {
          const { question, answer } = entry;
          const feedback = answerByQuestion.get(answer.questionId);
          const part = question?.part ?? 1;
          const topic = question?.topic ?? t("report.speakingAnswer");
          const prompt = question?.prompt ?? t("report.yourAnswer");
          const segments = splitTranscript(
            answer.transcript,
            feedback?.highlights ?? [],
          );
          const hasInlineFixes = segments.some(
            (segment) => segment.highlight !== undefined,
          );
          const lookupEnabled = lookupAnswers.has(answer.questionId);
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
                    {t(`run.part${part}`)} · {topic}
                  </p>
                  <p className="mt-1 font-medium leading-snug text-ink sm:text-[17px]">
                    {prompt}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  {feedback ? (
                    <span className="rounded-full bg-paper px-3 py-1.5 text-xs font-bold text-ink ring-1 ring-line">
                      {t("report.band", { band: formatBand(feedback.band) })}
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
                      <span>
                        {feedback.note}
                      </span>
                    </p>
                    {feedback.upgrade && !hasInlineFixes ? (
                      <div className="rounded-xl bg-paper p-3.5 text-sm leading-relaxed text-ink/75 ring-1 ring-line">
                        <span className="font-semibold text-ink">
                          {t("report.trySaying")}
                        </span>{" "}
                        <span className="italic">
                          &ldquo;
                          {feedback.upgrade}
                          &rdquo;
                        </span>
                      </div>
                    ) : null}
                    {feedback.pronunciation ? (
                      <div className="rounded-xl bg-paper p-3.5 text-sm leading-relaxed text-ink/75 ring-1 ring-line">
                        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                          <Mic size={12} aria-hidden />
                          {t("report.estimatedPronunciation")}
                        </p>
                        <p className="mt-1.5 text-ink/80">
                          {feedback.pronunciation.note}
                        </p>
                      </div>
                    ) : null}
                    {feedback.drill && answer.source === "voice" ? (
                      <p className="flex items-start gap-2.5 text-sm leading-relaxed text-ink/80">
                        <Sparkles
                          size={16}
                          className="mt-0.5 shrink-0 text-accent"
                          aria-hidden
                        />
                        <span>
                          <span className="font-semibold text-ink">
                            {t("report.yourDrill")}
                          </span>{" "}
                          {feedback.drill}
                        </span>
                      </p>
                    ) : null}
                  </div>
                ) : null}

                <div className="mt-4">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                    <span>{t("report.whatWeScored")}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-paper px-2.5 py-1 font-semibold normal-case tracking-normal text-ink/70 ring-1 ring-line">
                      {answer.source === "voice" ? (
                        <>
                          <Mic size={11} aria-hidden />
                          {t("report.spoken", {
                            time: formatTime(answer.durationSec),
                            stt:
                              answer.stt === "deepgram"
                                ? t("report.aiTranscript")
                                : t("report.browserTranscript"),
                          })}
                        </>
                      ) : (
                        <>
                          <Type size={11} aria-hidden />
                          {t("report.typedAnswer")} ·{" "}
                          {t("report.writtenEstimate")}
                        </>
                      )}
                    </span>
                  </div>
                  <div className="mt-2.5 flex justify-end">
                    <button
                      type="button"
                      onClick={() => toggleLookup(answer.questionId)}
                      aria-pressed={lookupEnabled}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${lookupEnabled ? "bg-ink text-paper" : "bg-paper text-ink/70 ring-1 ring-line hover:bg-cream"}`}
                    >
                      <BookOpen size={12} aria-hidden />
                      {lookupEnabled
                        ? t("report.lookupWordsOff")
                        : t("report.lookupWordsOn")}
                    </button>
                  </div>
                  <blockquote className="mt-2 rounded-2xl bg-paper p-4 text-[15px] leading-relaxed text-ink/80 ring-1 ring-line">
                    &ldquo;
                    {segments.map((segment, segmentIndex) =>
                      segment.highlight ? (
                        <span key={segmentIndex}>
                          <del className="text-muted line-through decoration-accent/60">
                            {segment.text}
                          </del>{" "}
                          <ins className="rounded bg-sage px-1.5 py-0.5 font-semibold text-ink no-underline">
                            {segment.highlight.better}
                          </ins>
                          {segment.highlight.gloss ? (
                            <span className="ml-1 text-xs text-muted">
                              ({segment.highlight.gloss})
                            </span>
                          ) : null}
                        </span>
                      ) : (
                        <span key={segmentIndex}>
                          {lookupEnabled ? (
                            <ClickableText text={segment.text} />
                          ) : (
                            segment.text
                          )}
                        </span>
                      ),
                    )}
                    &rdquo;
                  </blockquote>
                </div>

                {question ? (
                  <SampleAnswers
                    question={question}
                    myBand={feedback?.band}
                  />
                ) : null}
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
