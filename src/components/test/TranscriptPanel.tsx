"use client";

import { Fragment, useEffect, useRef } from "react";
import {
  AlertTriangle,
  Check,
  Clock,
  Eye,
  LoaderCircle,
  Mic,
  RotateCcw,
  Type,
} from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";
import type { Question } from "@/lib/questions";
import { countWords, formatTime } from "@/lib/report-utils";
import type { AnswerRecord } from "@/lib/types";

import type { AnswerRecorderState, TestStep } from "./types";

export interface TranscriptPanelProps {
  questions: Question[];
  answers: AnswerRecord[];
  currentIndex: number;
  question: Question;
  step: TestStep;
  recorder: AnswerRecorderState;
  notes: string;
  prepRemaining: number;
  typedText: string;
  typedError: string | null;
  answerError: string | null;
  handsFree: boolean;
  untimed: boolean;
  typedMode?: boolean;
  hideQuestionText: boolean;
  transcribeSlow: boolean;
  micStalled: boolean;
  typedStopped: boolean;
  onToggleQuestionText: () => void;
  onNotesChange: (value: string) => void;
  onStartPrep: () => void;
  onSkipPrep: () => void;
  onBeginTyped: () => void;
  onTypedTextChange: (value: string) => void;
  onTranscriptChange: (value: string) => void;
  onStartRecording: () => void;
}

function PrepRing({
  remaining,
  total,
}: {
  remaining: number;
  total: number;
}) {
  const radius = 26;
  const length = 2 * Math.PI * radius;
  const ratio = Math.max(0, Math.min(1, remaining / Math.max(1, total)));
  return (
    <div className="relative h-16 w-16 shrink-0" role="timer">
      <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          className="text-line"
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - ratio)}
          className="text-accent transition-all duration-200"
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-display text-base font-semibold tabular-nums text-ink">
        {formatTime(Math.max(0, remaining))}
      </span>
    </div>
  );
}

/** Chat-style conversation transcript. Only this box scrolls. */
export function TranscriptPanel({
  questions,
  answers,
  currentIndex,
  question,
  step,
  recorder,
  notes,
  prepRemaining,
  typedText,
  typedError,
  answerError,
  handsFree,
  untimed,
  typedMode = false,
  hideQuestionText,
  transcribeSlow,
  micStalled,
  typedStopped,
  onToggleQuestionText,
  onNotesChange,
  onStartPrep,
  onSkipPrep,
  onBeginTyped,
  onTypedTextChange,
  onTranscriptChange,
  onStartRecording,
}: TranscriptPanelProps) {
  const { t } = useI18n();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll only inside the transcript box, never the page.
  useEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    const frame = window.requestAnimationFrame(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      box.scrollTo({
        top: box.scrollHeight,
        behavior: reduce ? "auto" : "smooth",
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [
    currentIndex,
    step,
    recorder.phase,
    recorder.liveFinal,
    recorder.liveInterim,
    recorder.transcript,
    hideQuestionText,
    recorder.error,
    micStalled,
    answerError,
  ]);

  const micPrompt =
    !typedMode &&
    step !== "typed" &&
    recorder.phase === "idle" &&
    (micStalled || recorder.errorKind === "prompt");
  const micBlocked =
    !typedMode &&
    step !== "typed" &&
    recorder.phase === "idle" &&
    recorder.errorKind !== null &&
    recorder.errorKind !== "prompt";
  const typedWords = countWords(typedText);

  return (
    <div
      ref={scrollRef}
      role="log"
      aria-label={t("run.transcriptLabel")}
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3 sm:px-6"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 pb-2">
        {questions.map((item, index) => {
          if (index > currentIndex) return null;
          const isCurrent = index === currentIndex;
          const savedAnswer = answers.find(
            (entry) => entry.questionId === item.id,
          );
          const hidden = isCurrent && hideQuestionText;

          return (
            <Fragment key={item.id}>
              <article className="max-w-[92%] rounded-2xl rounded-tl-md bg-cream px-4 py-3 text-ink ring-1 ring-line sm:max-w-[85%]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-accent">
                    {item.part === 2 && isCurrent
                      ? t("run.cueCardTitle")
                      : t("run.examiner")}
                  </span>
                  <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-semibold text-ink/70">
                    {t(`run.part${item.part}`)} · {item.topic}
                  </span>
                </div>

                {hidden ? (
                  <div className="mt-2">
                    <p className="text-sm leading-relaxed text-muted">
                      {t("run.questionHiddenNotice")}
                    </p>
                    <button
                      type="button"
                      onClick={onToggleQuestionText}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-2 text-xs font-semibold text-ink ring-1 ring-line transition-colors hover:bg-cream"
                    >
                      <Eye size={13} aria-hidden />
                      {t("run.showQuestionText")}
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="mt-1.5 font-display text-[1.15rem] font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-[1.35rem]">
                      {item.prompt}
                    </p>
                    {item.part === 2 && (item.bullets ?? []).length > 0 ? (
                      <div className="mt-2.5 rounded-xl bg-paper/80 px-3 py-2.5 ring-1 ring-line">
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                          {t("run.youShouldSay")}
                        </p>
                        <ul className="mt-1.5 space-y-1">
                          {(item.bullets ?? []).map((bullet, bulletIndex) => (
                            <li
                              key={`${bulletIndex}-${bullet}`}
                              className="flex gap-2 text-sm leading-snug text-ink/80"
                            >
                              <span
                                aria-hidden
                                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent"
                              />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </>
                )}
              </article>

              {!isCurrent && savedAnswer ? (
                <article className="ml-auto max-w-[92%] rounded-2xl rounded-tr-md bg-ink px-4 py-3 text-paper sm:max-w-[85%]">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-lime">
                    <span>{t("run.you")}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 font-semibold normal-case tracking-normal text-paper/80">
                      {savedAnswer.source === "voice" ? (
                        <>
                          <Mic size={10} aria-hidden />
                          {t("run.spokenTag")}
                          {savedAnswer.durationSec > 0
                            ? ` · ${formatTime(savedAnswer.durationSec)}`
                            : ""}
                        </>
                      ) : (
                        <>
                          <Type size={10} aria-hidden />
                          {t("run.typedTag")}
                        </>
                      )}
                    </span>
                  </div>
                  <p className="mt-1.5 whitespace-pre-wrap text-[15px] leading-relaxed text-paper/90">
                    {savedAnswer.transcript}
                  </p>
                </article>
              ) : null}

              {isCurrent && step !== "typed" && recorder.phase === "recording" ? (
                <article
                  aria-live="polite"
                  className="ml-auto max-w-[92%] rounded-2xl rounded-tr-md bg-ink px-4 py-3 text-paper sm:max-w-[85%]"
                >
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-lime">
                    <span className="relative flex h-2 w-2" aria-hidden>
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                    </span>
                    {t("run.statusListening")}
                  </div>
                  {recorder.liveFinal || recorder.liveInterim ? (
                    <p className="mt-1.5 text-[15px] leading-relaxed text-paper/90">
                      {recorder.liveFinal}{" "}
                      {recorder.liveInterim ? (
                        <span className="italic text-paper/65">
                          {recorder.liveInterim}
                        </span>
                      ) : null}
                    </p>
                  ) : (
                    <p className="mt-1.5 text-sm leading-relaxed text-paper/65">
                      {t("run.liveBubble")}
                    </p>
                  )}
                </article>
              ) : null}

              {isCurrent && step !== "typed" && recorder.phase === "transcribing" ? (
                <article
                  role="status"
                  aria-live="polite"
                  className="ml-auto flex max-w-[92%] items-start gap-2.5 rounded-2xl rounded-tr-md bg-ink px-4 py-3 text-paper sm:max-w-[85%]"
                >
                  <LoaderCircle
                    size={16}
                    className="mt-0.5 shrink-0 animate-spin text-lime"
                    aria-hidden
                  />
                  <div>
                    <p className="text-sm font-semibold">
                      {t("run.statusProcessing")}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-paper/65">
                      {transcribeSlow
                        ? t("run.transcribingSlow")
                        : t("transcribing.body")}
                    </p>
                  </div>
                </article>
              ) : null}

              {isCurrent && step !== "typed" && recorder.phase === "review" ? (
                <article className="ml-auto w-full max-w-[92%] rounded-2xl rounded-tr-md bg-ink px-4 py-3 text-paper sm:max-w-[85%]">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-lime">
                    <span>{t("run.you")}</span>
                    {handsFree ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2 py-0.5 font-semibold tracking-normal text-ink">
                        <Check size={11} strokeWidth={3} aria-hidden />
                        {t("run.gotItChip")}
                      </span>
                    ) : null}
                  </div>
                  {recorder.audioUrl ? (
                    <audio
                      controls
                      src={recorder.audioUrl}
                      aria-label={t("review.audioAria")}
                      className="mt-2 h-10 w-full"
                    />
                  ) : null}
                  <label htmlFor="review-transcript" className="sr-only">
                    {t("review.transcriptAria")}
                  </label>
                  <textarea
                    id="review-transcript"
                    value={recorder.transcript}
                    onChange={(event) => onTranscriptChange(event.target.value)}
                    rows={3}
                    placeholder={t("review.placeholder")}
                    className="mt-2 w-full resize-none rounded-xl border-0 bg-white/10 p-3 text-[15px] leading-relaxed text-paper ring-1 ring-white/15 placeholder:text-paper/45 focus:ring-2 focus:ring-lime focus:outline-none"
                  />
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-paper/65">
                    <span>
                      {t("review.words", {
                        count: countWords(recorder.transcript),
                        time: formatTime(
                          recorder.meta?.durationSec ?? recorder.elapsed,
                        ),
                      })}
                    </span>
                    <span>{t("run.reviewHint")}</span>
                  </div>
                  {recorder.note ? (
                    <p className="mt-1.5 text-[11px] leading-relaxed text-paper/60">
                      {recorder.note}
                    </p>
                  ) : null}
                  {recorder.error ? (
                    <p
                      role="alert"
                      className="mt-2 rounded-xl bg-white/10 px-3 py-2 text-xs leading-relaxed text-paper/90"
                    >
                      {recorder.error}
                    </p>
                  ) : null}
                  {answerError ? (
                    <p
                      role="alert"
                      className="mt-2 rounded-xl bg-white/10 px-3 py-2 text-xs leading-relaxed text-paper/90"
                    >
                      {answerError}
                    </p>
                  ) : null}
                </article>
              ) : null}

              {isCurrent && step === "typed" ? (
                <article className="ml-auto w-full max-w-[92%] rounded-2xl rounded-tr-md bg-cream px-4 py-3 text-ink ring-1 ring-ink/15 sm:max-w-[85%]">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-accent">
                    <span>{t("run.you")}</span>
                    <span className="rounded-full bg-sage px-2 py-0.5 font-semibold tracking-normal text-ink/70">
                      {untimed ? t("typed.untimed") : t("run.typedTag")}
                    </span>
                  </div>
                  <label htmlFor="typed-answer" className="sr-only">
                    {t("typed.aria")}
                  </label>
                  <textarea
                    id="typed-answer"
                    value={typedText}
                    onChange={(event) => onTypedTextChange(event.target.value)}
                    rows={4}
                    maxLength={6000}
                    placeholder={t("typed.placeholder")}
                    autoFocus
                    className="mt-2 w-full resize-none rounded-xl border-0 bg-white p-3 text-[15px] leading-relaxed text-ink ring-1 ring-line placeholder:text-muted focus:ring-2 focus:ring-ink focus:outline-none"
                  />
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
                    <span>{t("run.wordCount", { count: typedWords })}</span>
                    {untimed ? (
                      <span>{t("setup.typedQuickNote")}</span>
                    ) : (
                      <span>{t("run.typedHintFull")}</span>
                    )}
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                    {t("typed.disclosure")}
                  </p>
                  {typedError ? (
                    <p
                      role="alert"
                      className="mt-2 rounded-xl bg-accent-soft px-3 py-2 text-xs leading-relaxed text-ink/90 ring-1 ring-accent/20"
                    >
                      {typedError}
                    </p>
                  ) : null}
                  {typedStopped ? (
                    <p
                      role="status"
                      className="mt-2 text-xs font-semibold text-accent"
                    >
                      {t("run.timeUp")}
                    </p>
                  ) : null}
                </article>
              ) : null}

              {isCurrent && question.part === 2 && step === "cue" ? (
                <article className="mx-auto w-full max-w-2xl rounded-2xl bg-cream px-4 py-3 ring-1 ring-ink/10">
                  <div className="flex items-start gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sage text-ink">
                      <Clock size={17} aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink">
                        {t("cue.title")}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">
                        {handsFree ? t("cue.handsFreeBody") : t("cue.body")}
                      </p>
                    </div>
                  </div>
                  <label
                    htmlFor="part2-notes-cue"
                    className="mt-3 block text-[11px] font-semibold text-ink/70"
                  >
                    {t("run.notesLabel")}
                  </label>
                  <textarea
                    id="part2-notes-cue"
                    value={notes}
                    onChange={(event) => onNotesChange(event.target.value)}
                    rows={2}
                    maxLength={500}
                    placeholder={t("run.notesPlaceholder")}
                    className="mt-1.5 w-full resize-none rounded-xl border-0 bg-paper p-3 text-sm leading-relaxed text-ink ring-1 ring-line placeholder:text-muted focus:ring-2 focus:ring-ink focus:outline-none"
                  />
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onStartPrep}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
                    >
                      <Clock size={15} aria-hidden />
                      {t("run.prepStart")}
                    </button>
                    <button
                      type="button"
                      onClick={onSkipPrep}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold text-ink/80 ring-1 ring-line transition-colors hover:bg-paper"
                    >
                      {t("run.prepSkip")}
                    </button>
                  </div>
                </article>
              ) : null}

              {isCurrent && question.part === 2 && step === "prep" ? (
                <article className="mx-auto w-full max-w-2xl rounded-2xl bg-cream px-4 py-3 ring-1 ring-ink/10">
                  <div className="flex items-center gap-3">
                    <PrepRing
                      remaining={prepRemaining}
                      total={question.prepSeconds || 60}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink">
                        {t("prep.title")}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">
                        {typedMode
                          ? t("typed.prepHint")
                          : handsFree
                            ? t("run.prepAutoHint")
                            : t("cue.body")}
                      </p>
                    </div>
                  </div>
                  <label
                    htmlFor="part2-notes-prep"
                    className="mt-3 block text-[11px] font-semibold text-ink/70"
                  >
                    {t("run.notesLabel")}
                  </label>
                  <textarea
                    id="part2-notes-prep"
                    value={notes}
                    onChange={(event) => onNotesChange(event.target.value)}
                    rows={2}
                    maxLength={500}
                    placeholder={t("run.notesPlaceholder")}
                    className="mt-1.5 w-full resize-none rounded-xl border-0 bg-paper p-3 text-sm leading-relaxed text-ink ring-1 ring-line placeholder:text-muted focus:ring-2 focus:ring-ink focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={onSkipPrep}
                    className="mt-2.5 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-ink-2 sm:w-auto"
                  >
                    <Mic size={15} aria-hidden />
                    {t("run.prepReady")}
                  </button>
                </article>
              ) : null}

              {isCurrent && micPrompt ? (
                <article
                  role="status"
                  className="mx-auto w-full max-w-xl rounded-2xl bg-cream px-4 py-3 ring-1 ring-ink/10"
                >
                  <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <Mic size={16} aria-hidden />
                    {t("run.micPromptTitle")}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink/80">
                    {recorder.error && recorder.errorKind === "prompt"
                      ? recorder.error
                      : t("run.micPromptHint")}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onStartRecording}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
                    >
                      <RotateCcw size={14} aria-hidden />
                      {t("run.micTryAgain")}
                    </button>
                    <button
                      type="button"
                      onClick={onBeginTyped}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-paper px-4 py-2 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-cream"
                    >
                      <Type size={14} aria-hidden />
                      {t("run.typeInstead")}
                    </button>
                  </div>
                </article>
              ) : null}

              {isCurrent && micBlocked ? (
                <article
                  role="alert"
                  className="mx-auto w-full max-w-xl rounded-2xl bg-accent-soft px-4 py-3 ring-1 ring-accent/25"
                >
                  <p className="flex items-center gap-2 text-sm font-semibold text-accent">
                    <AlertTriangle size={16} aria-hidden />
                    {t("run.micPermissionTitle")}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink/80">
                    {recorder.error && recorder.errorKind
                      ? recorder.error
                      : t("run.micBlockedHint")}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onStartRecording}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
                    >
                      <RotateCcw size={14} aria-hidden />
                      {t("run.micTryAgain")}
                    </button>
                    <button
                      type="button"
                      onClick={onBeginTyped}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-paper px-4 py-2 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-cream"
                    >
                      <Type size={14} aria-hidden />
                      {t("run.typeInstead")}
                    </button>
                  </div>
                </article>
              ) : null}

              {isCurrent &&
              step !== "typed" &&
              recorder.phase === "review" &&
              answerError ? (
                <p
                  role="alert"
                  className="mx-auto w-full max-w-xl rounded-2xl bg-accent-soft px-4 py-3 text-sm leading-relaxed text-ink/90 ring-1 ring-accent/20"
                >
                  {answerError}
                </p>
              ) : null}
            </Fragment>
          );
        })}
        <div aria-hidden className="h-1" />
      </div>
    </div>
  );
}
