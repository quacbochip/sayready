"use client";

import { Clock, Mic, Type } from "lucide-react";

import type { Question } from "@/lib/questions";

import { AnswerCard } from "./AnswerCard";
import { ErrorCallout } from "./ErrorCallout";
import { TEXT_BTN } from "./styles";

export interface ReadyPanelProps {
  part: Question["part"];
  answerSeconds: number;
  error: string | null;
  onStart: () => void;
  onBeginTyped: () => void;
}

/** Idle answer panel that asks the candidate to start recording. */
export function ReadyPanel({
  part,
  answerSeconds,
  error,
  onStart,
  onBeginTyped,
}: ReadyPanelProps) {
  return (
    <AnswerCard
      eyebrow="Your answer"
      title={
        part === 2 ? "Speak for up to two minutes." : "Ready when you are."
      }
      icon={
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
          <Mic size={19} aria-hidden />
        </span>
      }
    >
      {error ? <ErrorCallout message={error} /> : null}
      <p className="text-sm leading-relaxed text-muted">
        Find your first sentence in your head, then start. Speak at a natural
        pace — you can stop early when you&apos;ve finished.
      </p>

      <div className="mt-6 flex flex-col items-center rounded-[1.5rem] bg-cream px-5 py-7 text-center ring-1 ring-line">
        <button
          type="button"
          onClick={onStart}
          aria-label="Start speaking"
          className="grid h-[76px] w-[76px] place-items-center rounded-full bg-accent text-white shadow-[0_18px_36px_-14px_rgba(226,99,58,0.7)] transition-transform hover:scale-105 active:scale-95"
        >
          <Mic size={29} strokeWidth={2.1} aria-hidden />
        </button>
        <p className="mt-4 text-sm font-semibold text-ink">
          Tap to start speaking
        </p>
        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
          <Clock size={13} aria-hidden />
          {part === 2 ? "Up to 2 minutes" : `Up to ${answerSeconds} seconds`}{" "}
          · stops automatically
        </p>
      </div>

      <div className="mt-4 flex justify-center">
        <button type="button" onClick={onBeginTyped} className={TEXT_BTN}>
          <Type size={14} aria-hidden />
          Type instead
        </button>
      </div>
      {part !== 2 ? (
        <p className="mt-2 text-center text-xs leading-relaxed text-muted/80">
          Live captions appear while you speak in most Chrome and Edge
          browsers.
        </p>
      ) : null}
    </AnswerCard>
  );
}
