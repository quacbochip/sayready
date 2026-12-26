"use client";

import { Clock, Square, Type } from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";
import { formatTime } from "@/lib/report-utils";

import { RECORDING_BARS } from "./constants";

export interface RecordingPanelProps {
  elapsed: number;
  answerSeconds: number;
  liveFinal: string;
  liveInterim: string;
  browserSpeechSupported: boolean;
  handsFree?: boolean;
  onStop: () => void;
  onSwitchToTyped: () => void;
}

const RING_RADIUS = 27;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

/** Active recording panel with live transcript and a stop button. */
export function RecordingPanel({
  elapsed,
  answerSeconds,
  liveFinal,
  liveInterim,
  browserSpeechSupported,
  handsFree = false,
  onStop,
  onSwitchToTyped,
}: RecordingPanelProps) {
  const { t } = useI18n();
  const remaining = Math.max(0, Math.ceil(answerSeconds - elapsed));
  const ratio =
    answerSeconds > 0
      ? Math.max(0, Math.min(1, remaining / answerSeconds))
      : 0;
  const ringClass =
    ratio > 0.4
      ? "text-lime"
      : ratio > 0.2
        ? "text-amber-400"
        : "text-accent-bright";

  return (
    <section className="relative overflow-hidden rounded-[2rem] bg-ink p-6 text-paper ring-1 ring-ink sm:p-8">
      <div aria-hidden className="bg-grain pointer-events-none absolute inset-0 opacity-20" />
      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-lime">
            <span className="relative flex h-2.5 w-2.5" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
            </span>
            {t("rec.recording")}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium tabular-nums text-paper/85">
            <Clock size={13} className="text-lime" aria-hidden />
            {formatTime(elapsed)}{" "}
            <span className="text-paper/70">/ {formatTime(answerSeconds)}</span>
          </span>
        </div>

        <div
          className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-6"
          role="timer"
          aria-label={t("rec.secondsLeft", { seconds: remaining })}
        >
          <div className="relative h-[76px] w-[76px] shrink-0">
            <svg viewBox="0 0 64 64" className="h-[76px] w-[76px] -rotate-90">
              <circle
                cx="32"
                cy="32"
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="5"
              />
              <circle
                cx="32"
                cy="32"
                r={RING_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={RING_LENGTH}
                strokeDashoffset={RING_LENGTH * (1 - ratio)}
                className={`transition-all duration-200 ${ringClass}`}
              />
            </svg>
            <span className="absolute inset-0 grid place-items-center font-display text-xl font-semibold tabular-nums text-paper">
              {remaining}
            </span>
          </div>
          <div
            aria-hidden
            className="flex h-14 items-center justify-center gap-1 sm:h-16 sm:flex-1 sm:gap-1.5"
          >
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
        </div>

        <div className="mt-6 min-h-[112px] rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-paper/70">
            {t("rec.liveTranscript")}
          </p>
          <div aria-live="polite" aria-atomic="true">
            {liveFinal || liveInterim ? (
              <p className="mt-2 text-[15px] leading-relaxed text-paper/90">
                {liveFinal}{" "}
                {liveInterim ? (
                  <span className="italic text-paper/70">{liveInterim}</span>
                ) : null}
              </p>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-paper/70">
                {browserSpeechSupported
                  ? t("rec.startSpeaking")
                  : t("rec.listeningFallback")}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={onStop}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#8f3517] focus-visible:outline-paper sm:w-auto sm:px-8"
          >
            <Square size={13} fill="currentColor" aria-hidden />
            {t("rec.stop")}
          </button>
          <p className="text-center text-xs text-paper/70">
            {handsFree
              ? t("rec.autoStopHandsFree", { time: formatTime(answerSeconds) })
              : t("rec.autoStop", { time: formatTime(answerSeconds) })}
          </p>
          <button
            type="button"
            onClick={onSwitchToTyped}
            className="inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-paper/70 underline-offset-4 transition-colors hover:text-paper hover:underline"
          >
            <Type size={14} aria-hidden />
            {t("rec.typeInstead")}
          </button>
        </div>
      </div>
    </section>
  );
}
