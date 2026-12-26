"use client";

import {
  Clock,
  Eye,
  EyeOff,
  Lightbulb,
  NotebookPen,
  Square,
  Volume2,
} from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";
import type { Question } from "@/lib/questions";
import { normalizeLevel } from "@/lib/tests/schema";

export interface QuestionCardProps {
  question: Question;
  /** True in typing mode: show the untimed label instead of the speaking timer. */
  untimed?: boolean;
  notes: string;
  showNotes: boolean;
  questionVisible: boolean;
  speechSupported: boolean;
  examinerSpeaking: boolean;
  onToggleQuestion: () => void;
  onSpeak: () => void;
}

const CARD_BTN =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-white/70 px-4 py-2.5 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-cream";

/** Question or Part 2 cue card. Hidden by default; the examiner reads it aloud. */
export function QuestionCard({
  question,
  untimed = false,
  notes,
  showNotes,
  questionVisible,
  speechSupported,
  examinerSpeaking,
  onToggleQuestion,
  onSpeak,
}: QuestionCardProps) {
  const { t } = useI18n();
  const timing = untimed
    ? t("typed.untimed")
    : question.part === 2
      ? t("run.timingPart2")
      : t("run.timingNormal", { seconds: question.answerSeconds });
  const topicLabel =
    question.part === 2
      ? t("run.topicLabel", { part: 2 })
      : t("run.topicPart", { part: question.part });

  return (
    <>
      <section className="rounded-[2rem] bg-cream p-6 shadow-[0_20px_50px_-40px_rgba(20,38,31,0.45)] ring-1 ring-line sm:p-8">
        {questionVisible ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-sage px-3 py-1 text-[11px] font-bold uppercase tracking-[0.13em] text-ink/70">
                  {question.topic}
                </span>
                <span className="rounded-full bg-accent-soft px-3 py-1 text-[11px] font-semibold text-accent">
                  {t(`level.${normalizeLevel(question.level, question.part)}`)}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
                <Clock size={14} aria-hidden />
                {timing}
              </span>
            </div>

            {question.part === 2 ? (
              <>
                <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
                  {t("run.cueCard")}
                </p>
                <h2 className="mt-2 font-display text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[2.35rem]">
                  {question.prompt}
                </h2>
                {(question.bullets ?? []).length > 0 ? (
                  <>
                    <p className="mt-5 text-sm font-semibold text-ink/80">
                      {t("run.youShouldSay")}
                    </p>
                    <ul className="mt-3 space-y-2.5">
                      {(question.bullets ?? []).map((bullet, index) => (
                        <li
                          key={`${index}-${bullet}`}
                          className="flex gap-3 text-[15px] leading-relaxed text-ink/80"
                        >
                          <span
                            aria-hidden
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
                {question.hint ? (
                  <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-accent-soft/70 p-4 text-sm leading-relaxed text-ink/80 ring-1 ring-accent/10">
                    <Lightbulb
                      size={16}
                      className="mt-0.5 shrink-0 text-accent"
                      aria-hidden
                    />
                    <p>
                      <span className="font-semibold text-ink">
                        {t("run.tip")}
                      </span>{" "}
                      {question.hint}
                    </p>
                  </div>
                ) : null}
              </>
            ) : (
              <>
                <p className="mt-6 text-sm text-muted">{t("run.examinerAsks")}</p>
                <h2 className="mt-3 font-display text-[2.05rem] font-semibold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[2.65rem]">
                  {question.prompt}
                </h2>
                {question.hint ? (
                  <div className="mt-7 flex items-start gap-2.5 rounded-2xl bg-white/70 p-4 text-sm leading-relaxed text-ink/80 ring-1 ring-line">
                    <Lightbulb
                      size={16}
                      className="mt-0.5 shrink-0 text-accent"
                      aria-hidden
                    />
                    <p>
                      <span className="font-semibold text-ink">
                        {t("run.tip")}
                      </span>{" "}
                      {question.hint}
                    </p>
                  </div>
                ) : null}
              </>
            )}
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-sage px-3 py-1 text-[11px] font-bold uppercase tracking-[0.13em] text-ink/70">
                {topicLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
                <Clock size={14} aria-hidden />
                {timing}
              </span>
            </div>
            <div className="mt-7 flex items-start gap-3.5">
              <span
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${
                  examinerSpeaking
                    ? "bg-accent text-white"
                    : "bg-accent-soft text-accent"
                }`}
              >
                <Volume2 size={19} aria-hidden />
              </span>
              <div>
                <h2 className="font-display text-[1.7rem] font-semibold leading-tight tracking-[-0.02em] text-ink">
                  {examinerSpeaking
                    ? t("run.examinerSpeaking")
                    : t("run.questionHidden")}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {untimed
                    ? t("run.hiddenHintTypedBefore")
                    : t("run.hiddenHintBefore")}{" "}
                  <span className="font-semibold text-ink/80">
                    {t("run.showQuestion")}
                  </span>{" "}
                  {untimed
                    ? t("run.hiddenHintTypedAfter")
                    : t("run.hiddenHintAfter")}
                </p>
              </div>
            </div>
          </>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleQuestion}
            aria-expanded={questionVisible}
            className={CARD_BTN}
          >
            {questionVisible ? (
              <EyeOff size={15} aria-hidden />
            ) : (
              <Eye size={15} aria-hidden />
            )}
            {questionVisible ? t("run.hideQuestion") : t("run.showQuestion")}
          </button>
          {speechSupported ? (
            <button type="button" onClick={onSpeak} className={CARD_BTN}>
              {examinerSpeaking ? (
                <Square size={12} fill="currentColor" aria-hidden />
              ) : (
                <Volume2 size={15} aria-hidden />
              )}
              {examinerSpeaking ? t("run.stopVoice") : t("run.playQuestion")}
            </button>
          ) : null}
        </div>
      </section>

      {showNotes ? (
        <div className="mt-4 rounded-2xl bg-lime/20 p-4 ring-1 ring-ink/5">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink/70">
            <NotebookPen size={13} aria-hidden />
            {t("run.notes")}
          </p>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink/75">
            {notes}
          </p>
        </div>
      ) : null}
    </>
  );
}
