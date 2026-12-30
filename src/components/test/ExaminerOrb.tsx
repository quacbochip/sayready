"use client";

import { AlertTriangle, Clock, LoaderCircle, Mic } from "lucide-react";

import { useI18n } from "@/lib/i18n/provider";

export type OrbState =
  | "idle"
  | "speaking"
  | "listening"
  | "thinking"
  | "prep"
  | "prompt"
  | "blocked";

export interface OrbTimer {
  /** Seconds shown in the ring. */
  remaining: number;
  /** Total seconds in the ring. */
  total: number;
  /** True when the soft limit passed and the answer should wrap up. */
  wrap: boolean;
  /** True when time is fully over. */
  timeUp: boolean;
}

export interface ExaminerOrbProps {
  state: OrbState;
  statusText: string;
  timer?: OrbTimer | null;
  /** Small hint under the status, for example the input mode hint. */
  hint?: string;
}

const RING_RADIUS = 24;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

/** Calm examiner presence with speaking, listening and thinking animations. */
export function ExaminerOrb({
  state,
  statusText,
  timer = null,
  hint,
}: ExaminerOrbProps) {
  const { t } = useI18n();
  const tone =
    state === "blocked"
      ? "bg-accent-soft text-accent ring-accent/25"
      : state === "prompt"
        ? "bg-cream text-accent ring-accent/25"
        : state === "listening"
        ? "bg-accent text-white ring-accent/30"
        : state === "thinking"
          ? "bg-sage text-ink ring-ink/10"
          : state === "speaking"
            ? "bg-ink text-lime ring-ink"
            : "bg-cream text-accent ring-line";

  const bars = [0, 1, 2, 3, 4];

  return (
    <section
      aria-label={t("turn.examinerLabel")}
      className="shrink-0 px-4 pb-2 pt-2 sm:px-6"
    >
      <div className="mx-auto flex max-w-3xl items-center gap-3">
        <div className="relative grid h-16 w-16 shrink-0 place-items-center">
          {(state === "speaking" || state === "listening") && (
            <>
              <span
                aria-hidden
                className="orb-ring absolute inset-0 rounded-full border border-accent/35"
              />
              <span
                aria-hidden
                className="orb-ring orb-ring-delay absolute inset-0 rounded-full border border-accent/20"
              />
            </>
          )}
          <span
            className={`orb-core relative grid h-12 w-12 place-items-center rounded-full ring-2 ${tone} ${
              state === "speaking" ? "orb-speaking" : ""
            }`}
          >
            {state === "thinking" ? (
              <LoaderCircle size={20} className="animate-spin" aria-hidden />
            ) : state === "blocked" ? (
              <AlertTriangle size={20} aria-hidden />
            ) : state === "prompt" ? (
              <Mic size={20} aria-hidden />
            ) : state === "prep" ? (
              <Clock size={20} aria-hidden />
            ) : (
              <span aria-hidden className="flex h-5 items-center gap-[3px]">
                {bars.map((bar) => (
                  <span
                    key={bar}
                    className={`orb-bar w-[3px] rounded-full bg-current ${
                      state === "speaking" || state === "listening"
                        ? ""
                        : "h-1 opacity-50"
                    }`}
                    style={
                      state === "speaking" || state === "listening"
                        ? {
                            height: `${[35, 65, 100, 55, 30][bar]}%`,
                            animationDelay: `${bar * 0.11}s`,
                          }
                        : undefined
                    }
                  />
                ))}
              </span>
            )}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-accent">
            {t("turn.examinerLabel")}
          </p>
          <p
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="mt-0.5 truncate font-display text-[17px] font-semibold leading-tight tracking-[-0.01em] text-ink sm:text-xl"
          >
            {statusText}
          </p>
          {timer && timer.wrap ? (
            <p className="mt-0.5 truncate text-xs font-semibold text-accent">
              {timer.timeUp
                ? t("run.timeUp")
                : t("run.wrapUp", { seconds: timer.remaining })}
            </p>
          ) : hint ? (
            <p className="mt-0.5 truncate text-[11px] leading-snug text-muted">
              {hint}
            </p>
          ) : null}
        </div>

        {timer ? (
          <div
            className="relative h-14 w-14 shrink-0"
            role="timer"
            aria-label={t("run.timerAria", { seconds: timer.remaining })}
          >
            <svg viewBox="0 0 56 56" className="h-14 w-14 -rotate-90">
              <circle
                cx="28"
                cy="28"
                r={RING_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                className="text-line"
              />
              <circle
                cx="28"
                cy="28"
                r={RING_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={RING_LENGTH}
                strokeDashoffset={
                  RING_LENGTH *
                  (1 -
                    Math.max(
                      0,
                      Math.min(1, timer.remaining / Math.max(1, timer.total)),
                    ))
                }
                className={`transition-all duration-200 ${
                  timer.wrap || timer.timeUp
                    ? "text-accent"
                    : timer.remaining <= 10
                      ? "text-accent-bright"
                      : "text-ink"
                }`}
              />
            </svg>
            <span className="absolute inset-0 grid place-items-center font-display text-sm font-semibold tabular-nums text-ink">
              {timer.timeUp ? "0" : timer.remaining}
            </span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
