"use client";

import { ArrowRight, Mic, Type } from "lucide-react";

import { countWords } from "@/lib/report-utils";

import { AnswerCard } from "./AnswerCard";
import { PRIMARY, SECONDARY } from "./styles";

export interface TypedAnswerPanelProps {
  text: string;
  onChange: (value: string) => void;
  error: string | null;
  isLastQuestion: boolean;
  onSave: () => void;
  onBackToSpeaking: () => void;
}

/** Typing fallback panel for candidates who prefer not to record. */
export function TypedAnswerPanel({
  text,
  onChange,
  error,
  isLastQuestion,
  onSave,
  onBackToSpeaking,
}: TypedAnswerPanelProps) {
  return (
    <AnswerCard
      eyebrow="Typing mode"
      title="Write your answer."
      icon={
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sage text-ink">
          <Type size={19} aria-hidden />
        </span>
      }
    >
      <p className="text-sm leading-relaxed text-muted">
        Write as you would speak: full sentences, with a reason or an example.
      </p>
      <label htmlFor="typed-answer" className="sr-only">
        Your typed answer
      </label>
      <textarea
        id="typed-answer"
        value={text}
        onChange={(event) => onChange(event.target.value)}
        rows={7}
        maxLength={6000}
        placeholder="Start your answer here..."
        autoFocus
        className="mt-4 w-full resize-y rounded-2xl border-0 bg-cream p-4 text-[15px] leading-relaxed text-ink ring-1 ring-line placeholder:text-muted/50 focus:ring-2 focus:ring-ink focus:outline-none"
      />
      <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted">
        <span>{countWords(text)} words</span>
        <span>At least 5 words to score</span>
      </div>
      {error ? (
        <p
          role="alert"
          className="mt-3 rounded-2xl bg-accent-soft px-4 py-3 text-sm leading-relaxed text-ink/90 ring-1 ring-accent/20"
        >
          {error}
        </p>
      ) : null}
      <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onSave}
          className={`${PRIMARY} flex-1 py-3.5`}
        >
          {isLastQuestion ? "Save & see my score" : "Save & continue"}
          <ArrowRight size={16} aria-hidden />
        </button>
        <button type="button" onClick={onBackToSpeaking} className={SECONDARY}>
          <Mic size={15} aria-hidden />
          Back to speaking
        </button>
      </div>
    </AnswerCard>
  );
}
