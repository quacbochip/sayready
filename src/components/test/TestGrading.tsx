"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AudioLines,
  Check,
  CircleAlert,
  LoaderCircle,
  RotateCcw,
} from "lucide-react";

import { Logo } from "@/components/Logo";
import { useI18n } from "@/lib/i18n/provider";

import { GRADING_STEP_COUNT } from "./constants";
import { PRIMARY, SECONDARY } from "./styles";

export interface TestGradingProps {
  gradingError: string | null;
  gradingStep: number;
  queuePosition: number | null;
  questionCount: number;
  onRetry: () => void;
}

/** Loading and retry screen shown while the report is being generated. */
export function TestGrading({
  gradingError,
  gradingStep,
  queuePosition,
  questionCount,
  onRetry,
}: TestGradingProps) {
  const { t } = useI18n();
  const activeStep = Math.min(gradingStep, GRADING_STEP_COUNT - 1);
  const steps = Array.from({ length: GRADING_STEP_COUNT }, (_, index) =>
    t(`grading.step${index + 1}`),
  );

  // Count the wait so the screen keeps changing while the score is on its way.
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (gradingError) return;
    const timer = window.setInterval(() => {
      setElapsed((current) => current + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [gradingError]);
  const waitingLong = elapsed >= 15;

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="border-b border-line/70">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center px-5 sm:px-8">
          <Logo compact />
        </div>
      </header>
      <main
        id="main-content"
        aria-busy={gradingError ? undefined : true}
        className="flex flex-1 items-center justify-center px-5 py-16 sm:px-8"
      >
        <div className="w-full max-w-xl text-center">
          {gradingError ? (
            <div className="animate-fade-up">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent-soft text-accent">
                <CircleAlert size={28} aria-hidden />
              </span>
              <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
                {t("grading.errorEyebrow")}
              </p>
              <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
                {t("grading.errorTitle")}
              </h1>
              <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-muted">
                {t("grading.errorBody", { error: gradingError })}
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <button type="button" onClick={onRetry} className={PRIMARY}>
                  {t("grading.retry")}
                  <RotateCcw size={15} aria-hidden />
                </button>
                <Link href="/" className={SECONDARY}>
                  {t("grading.backHome")}
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="relative mx-auto h-24 w-24">
                <div className="absolute inset-0 rounded-full border border-line" />
                <div
                  aria-hidden
                  className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-accent"
                  style={{ animationDuration: "1.8s" }}
                />
                <div className="absolute inset-0 grid place-items-center">
                  <AudioLines size={30} className="text-ink" aria-hidden />
                </div>
              </div>
              <p className="mt-7 text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
                {t("grading.eyebrow")}
              </p>
              <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
                {t("grading.title")}
              </h1>
              <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-muted">
                {t("grading.body", { count: questionCount })}
              </p>
              <div className="mx-auto mt-8 max-w-sm rounded-[1.75rem] bg-cream p-5 text-left ring-1 ring-line">
                <ul className="space-y-2.5">
                  {steps.map((label, index) => {
                    const done = index < activeStep;
                    const current = index === activeStep;
                    return (
                      <li
                        key={label}
                        className={`flex items-center gap-3 text-sm ${
                          current
                            ? "font-semibold text-ink"
                            : done
                              ? "font-medium text-ink/70"
                              : "text-muted"
                        }`}
                      >
                        {done ? (
                          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink text-paper">
                            <Check size={12} strokeWidth={3} aria-hidden />
                          </span>
                        ) : current ? (
                          <LoaderCircle
                            size={18}
                            className="shrink-0 animate-spin text-accent"
                            aria-hidden
                          />
                        ) : (
                          <span
                            aria-hidden
                            className="grid h-5 w-5 shrink-0 place-items-center"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-line" />
                          </span>
                        )}
                        <span aria-live={current ? "polite" : undefined}>
                          {label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <div className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-line">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-ink/60 transition-[width] duration-700"
                    style={{
                      width: `${(activeStep / GRADING_STEP_COUNT) * 100}%`,
                    }}
                  />
                  <div className="grading-bar absolute inset-y-0 left-0 w-1/4 rounded-full bg-accent" />
                </div>
                <p
                  className="mt-3 text-xs leading-relaxed text-muted"
                  aria-live={waitingLong ? "polite" : undefined}
                >
                  {queuePosition && queuePosition > 0
                    ? t("grading.queuePosition", { position: queuePosition })
                    : waitingLong
                      ? t("grading.elapsed", { seconds: elapsed })
                      : t("grading.waitNote")}
                </p>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
