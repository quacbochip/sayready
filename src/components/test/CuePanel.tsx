"use client";

import { Clock, NotebookPen, Type } from "lucide-react";

import { AnswerCard } from "./AnswerCard";
import { PRIMARY, SECONDARY, TEXT_BTN } from "./styles";

export interface CuePanelProps {
  notes: string;
  onNotesChange: (value: string) => void;
  onStartPrep: () => void;
  onSkipPrep: () => void;
  onBeginTyped: () => void;
}

/** Part 2 starting panel with optional notes and prep controls. */
export function CuePanel({
  notes,
  onNotesChange,
  onStartPrep,
  onSkipPrep,
  onBeginTyped,
}: CuePanelProps) {
  return (
    <AnswerCard
      eyebrow="Preparation"
      title="Take a minute to plan."
      icon={
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sage text-ink">
          <NotebookPen size={19} aria-hidden />
        </span>
      }
    >
      <p className="text-sm leading-relaxed text-muted">
        You&apos;ll have 60 seconds to prepare. Jot down key words, not full
        sentences.
      </p>
      <label
        htmlFor="part2-notes"
        className="mt-5 block text-xs font-semibold text-ink/70"
      >
        Notes (optional)
      </label>
      <textarea
        id="part2-notes"
        value={notes}
        onChange={(event) => onNotesChange(event.target.value)}
        rows={4}
        maxLength={500}
        placeholder="What, why, how, how I felt..."
        className="mt-2 w-full resize-none rounded-2xl border-0 bg-cream p-4 text-sm leading-relaxed text-ink ring-1 ring-line placeholder:text-muted/50 focus:ring-2 focus:ring-ink focus:outline-none"
      />
      <div className="mt-5 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onStartPrep}
          className={`${PRIMARY} w-full py-3.5`}
        >
          <Clock size={16} aria-hidden />
          Start 1-minute prep
        </button>
        <button
          type="button"
          onClick={onSkipPrep}
          className={`${SECONDARY} w-full`}
        >
          Skip prep and speak
        </button>
        <button
          type="button"
          onClick={onBeginTyped}
          className={`${TEXT_BTN} w-full`}
        >
          <Type size={14} aria-hidden />
          Type instead
        </button>
      </div>
    </AnswerCard>
  );
}
