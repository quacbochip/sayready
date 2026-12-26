"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Info, Mic, RotateCcw, Type } from "lucide-react";

import { REVIEW_AUTO_SAVE_SECONDS } from "@/lib/hands-free";
import { useI18n } from "@/lib/i18n/provider";
import { formatTime } from "@/lib/report-utils";

import { AnswerCard } from "./AnswerCard";
import { ErrorCallout } from "./ErrorCallout";
import { PRIMARY, SECONDARY } from "./styles";

export interface ReviewPanelProps {
  audioUrl: string | null;
  error: string | null;
  transcript: string;
  onTranscriptChange: (value: string) => void;
  wordCount: number;
  durationSec: number;
  note: string | null;
  answerError: string | null;
  /** True when answers save by themselves after a short countdown. */
  handsFree?: boolean;
  isLastQuestion: boolean;
  onSave: () => void;
  onRerecord: () => void;
  onSwitchToTyped: () => void;
}

/** Review panel that lets the candidate edit the transcript before saving. */
export function ReviewPanel({
  audioUrl,
  error,
  transcript,
  onTranscriptChange,
  wordCount,
  durationSec,
  note,
  answerError,
  handsFree = false,
  isLastQuestion,
  onSave,
  onRerecord,
  onSwitchToTyped,
}: ReviewPanelProps) {
  const { t } = useI18n();
  // Hands-free: count down, then save the answer. Editing the text or pressing
  // Cancel stops the timer so the answer is not saved by surprise.
  const [autoSaveOff, setAutoSaveOff] = useState(!handsFree);
  const [secondsLeft, setSecondsLeft] = useState(REVIEW_AUTO_SAVE_SECONDS);
  const onSaveRef = useRef(onSave);

  useEffect(() => {
    onSaveRef.current = onSave;
  });

  useEffect(() => {
    if (autoSaveOff) return;
    const timer = window.setTimeout(() => {
      if (secondsLeft <= 1) {
        setSecondsLeft(0);
        setAutoSaveOff(true);
        onSaveRef.current();
        return;
      }
      setSecondsLeft(secondsLeft - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [autoSaveOff, secondsLeft]);

  return (
    <AnswerCard
      eyebrow={isLastQuestion ? t("review.eyebrowLast") : t("review.eyebrow")}
      title={t("review.title")}
      icon={
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sage text-ink">
          <Check size={19} strokeWidth={2.6} aria-hidden />
        </span>
      }
    >
      <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-cream px-3 py-1 text-xs font-semibold text-ink/70 ring-1 ring-line">
        <span className="h-1.5 w-1.5 rounded-full bg-ink/60" aria-hidden />
        {t("rec.stopped")}
      </div>

      {audioUrl ? (
        <audio
          controls
          src={audioUrl}
          aria-label={t("review.audioAria")}
          className="mb-4 h-11 w-full"
        />
      ) : null}

      {error ? <ErrorCallout message={error} /> : null}

      <label htmlFor="review-transcript" className="sr-only">
        {t("review.transcriptAria")}
      </label>
      <textarea
        id="review-transcript"
        value={transcript}
        onChange={(event) => {
          onTranscriptChange(event.target.value);
          setAutoSaveOff(true);
        }}
        rows={7}
        placeholder={t("review.placeholder")}
        className="w-full resize-y rounded-2xl border-0 bg-cream p-4 text-base leading-relaxed text-ink ring-1 ring-line placeholder:text-muted focus:ring-2 focus:ring-ink focus:outline-none"
      />
      <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted">
        <span>
          {t("review.words", {
            count: wordCount,
            time: formatTime(durationSec),
          })}
        </span>
        <span className="inline-flex items-center gap-1">
          <Mic size={12} aria-hidden />
          {t("review.spoken")}
        </span>
      </div>
      {note ? (
        <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-muted">
          <Info size={13} className="mt-0.5 shrink-0" aria-hidden />
          {note}
        </p>
      ) : null}

      {answerError ? (
        <p
          role="alert"
          className="mt-3 rounded-2xl bg-accent-soft px-4 py-3 text-sm leading-relaxed text-ink/90 ring-1 ring-accent/20"
        >
          {answerError}
        </p>
      ) : null}

      {!autoSaveOff ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-accent-soft/70 px-4 py-3 ring-1 ring-accent/15">
          <div>
            <span role="status" className="sr-only">
              {t("review.autoSaveIn", { seconds: REVIEW_AUTO_SAVE_SECONDS })}
            </span>
            <p
              role="timer"
              aria-live="off"
              className="text-sm font-semibold text-ink"
            >
              {t("review.autoSaveIn", { seconds: secondsLeft })}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              {t("review.autoSaveHint")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAutoSaveOff(true)}
            className="rounded-full bg-white/80 px-3.5 py-2 text-xs font-semibold text-ink ring-1 ring-line transition-colors hover:bg-white"
          >
            {t("review.autoSaveCancel")}
          </button>
        </div>
      ) : null}

      <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onSave}
          className={`${PRIMARY} flex-1 py-3.5`}
        >
          {isLastQuestion ? t("review.saveLast") : t("review.saveNext")}
          <ArrowRight size={16} aria-hidden />
        </button>
        <button type="button" onClick={onRerecord} className={SECONDARY}>
          <RotateCcw size={15} aria-hidden />
          {t("review.rerecord")}
        </button>
      </div>
      <div className="mt-2 flex justify-center">
        <button
          type="button"
          onClick={onSwitchToTyped}
          className="inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-ink/75 underline-offset-4 transition-colors hover:text-ink hover:underline"
        >
          <Type size={14} aria-hidden />
          {t("review.typeInstead")}
        </button>
      </div>
    </AnswerCard>
  );
}
