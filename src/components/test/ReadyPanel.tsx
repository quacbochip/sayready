"use client";

import Link from "next/link";
import { Clock, Mic, ShieldCheck, Type } from "lucide-react";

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

      <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-paper p-3.5 text-xs leading-relaxed text-muted ring-1 ring-line">
        <ShieldCheck
          size={15}
          className="mt-0.5 shrink-0 text-accent"
          aria-hidden
        />
        <span>
          When you press the mic, you agree that your voice is recorded and
          sent for transcription. Live captions use your browser&apos;s speech
          service; Chrome tries on-device recognition first where supported.
          For the final transcript, our server sends the recording to Deepgram
          when Deepgram is configured, with data opt-out. Our server does not
          keep your recording after transcription. A temporary copy stays in
          your browser for playback, and it is deleted when you save the
          answer, re-record, move on or leave the question. Only your
          transcript is used for scoring. Do not record other people&apos;s
          private information.{" "}
          <Link
            href="/privacy"
            className="font-semibold text-ink/80 underline-offset-2 hover:underline"
          >
            Privacy Policy
          </Link>
        </span>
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
