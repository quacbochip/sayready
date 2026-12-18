"use client";

import Link from "next/link";
import {
  AudioLines,
  CircleAlert,
  LoaderCircle,
  RotateCcw,
} from "lucide-react";

import { Logo } from "@/components/Logo";

import { GRADING_STEPS } from "./constants";
import { PRIMARY, SECONDARY } from "./styles";

export interface TestGradingProps {
  gradingError: string | null;
  gradingStep: number;
  questionCount: number;
  onRetry: () => void;
}

/** Loading and retry screen shown while the report is being generated. */
export function TestGrading({
  gradingError,
  gradingStep,
  questionCount,
  onRetry,
}: TestGradingProps) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="border-b border-line/70">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center px-5 sm:px-8">
          <Logo compact />
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-16 sm:px-8">
        <div className="w-full max-w-xl text-center">
          {gradingError ? (
            <div className="animate-fade-up">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent-soft text-accent">
                <CircleAlert size={28} aria-hidden />
              </span>
              <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
                One more try
              </p>
              <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
                We couldn&apos;t finish your report.
              </h1>
              <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-muted">
                {gradingError} Your answers are still here, so you can try
                again.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <button type="button" onClick={onRetry} className={PRIMARY}>
                  Try scoring again
                  <RotateCcw size={15} aria-hidden />
                </button>
                <Link href="/" className={SECONDARY}>
                  Back to home
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="relative mx-auto h-24 w-24">
                <div className="absolute inset-0 rounded-full border border-line" />
                <div
                  className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-accent"
                  style={{ animationDuration: "1.8s" }}
                />
                <div className="absolute inset-0 grid place-items-center">
                  <AudioLines size={30} className="text-ink" aria-hidden />
                </div>
              </div>
              <p className="mt-7 text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
                Scoring your test
              </p>
              <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
                Reading between your words.
              </h1>
              <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-muted">
                We&apos;re reviewing all {questionCount} answers and writing
                your personal tips. This usually takes a few seconds.
              </p>
              <div className="mx-auto mt-8 max-w-sm rounded-[1.75rem] bg-cream p-5 text-left ring-1 ring-line">
                <div className="flex items-center gap-3">
                  <LoaderCircle
                    size={18}
                    className="shrink-0 animate-spin text-accent"
                    aria-hidden
                  />
                  <p
                    key={gradingStep}
                    className="animate-fade-in text-sm font-semibold text-ink"
                    aria-live="polite"
                  >
                    {GRADING_STEPS[gradingStep % GRADING_STEPS.length]}
                  </p>
                </div>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-line">
                  <div className="h-full w-1/2 animate-pulse rounded-full bg-ink/60" />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  With AI scoring on, this can take up to a minute. Keep this
                  tab open.
                </p>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
