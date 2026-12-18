"use client";

import { Clock, Square } from "lucide-react";

import { formatTime } from "@/lib/report-utils";

import { RECORDING_BARS } from "./constants";

export interface RecordingPanelProps {
  elapsed: number;
  answerSeconds: number;
  liveFinal: string;
  liveInterim: string;
  browserSpeechSupported: boolean;
  onStop: () => void;
}

/** Active recording panel with live transcript and a stop button. */
export function RecordingPanel({
  elapsed,
  answerSeconds,
  liveFinal,
  liveInterim,
  browserSpeechSupported,
  onStop,
}: RecordingPanelProps) {
  return (
    <section className="relative overflow-hidden rounded-[2rem] bg-ink p-6 text-paper ring-1 ring-ink sm:p-8">
      <div aria-hidden className="bg-grain pointer-events-none absolute inset-0 opacity-20" />
      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-lime">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
            </span>
            Recording
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium tabular-nums text-paper/85">
            <Clock size={13} className="text-lime" aria-hidden />
            {formatTime(elapsed)}{" "}
            <span className="text-paper/40">/ {formatTime(answerSeconds)}</span>
          </span>
        </div>

        <div aria-hidden className="mt-7 flex h-16 items-center justify-center gap-1 sm:gap-1.5">
          {RECORDING_BARS.map((height, index) => (
            <span
              key={index}
              className="wave-bar w-1 rounded-full bg-lime sm:w-1.5"
              style={{
                height: `${height}%`,
                animationDelay: `${(index % 7) * 0.09}s`,
              }}
            />
          ))}
        </div>

        <div className="mt-7 min-h-[112px] rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-paper/45">
            Live transcript
          </p>
          {liveFinal || liveInterim ? (
            <p className="mt-2 text-[15px] leading-relaxed text-paper/90">
              {liveFinal}{" "}
              {liveInterim ? (
                <span className="italic text-paper/45">{liveInterim}</span>
              ) : null}
            </p>
          ) : (
            <p className="mt-2 text-sm leading-relaxed text-paper/45">
              {browserSpeechSupported
                ? "Start speaking — your words will appear here."
                : "Listening... your answer will be transcribed when you stop."}
            </p>
          )}
        </div>

        <div className="mt-5 flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={onStop}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#d55730] sm:w-auto sm:px-8"
          >
            <Square size={13} fill="currentColor" aria-hidden />
            Stop answer
          </button>
          <p className="text-center text-xs text-paper/45">
            Auto-stops at {formatTime(answerSeconds)}. Stop early when
            you&apos;ve finished.
          </p>
        </div>
      </div>
    </section>
  );
}
