"use client";

import { Clock, X } from "lucide-react";

import { Logo } from "@/components/Logo";
import {
  TEST_MODES,
  type Question,
  type TestMode,
} from "@/lib/questions";

import { AnswerArea, type AnswerAreaProps } from "./AnswerArea";
import { QuestionCard } from "./QuestionCard";
import { TestProgress } from "./TestProgress";

export interface TestRunningProps extends AnswerAreaProps {
  mode: TestMode;
  questions: Question[];
  currentIndex: number;
  answeredCount: number;
  onQuit: () => void;
}

/** Active test screen with progress, question card, and answer area. */
export function TestRunning({
  mode,
  questions,
  question,
  currentIndex,
  answeredCount,
  onQuit,
  step,
  recorder,
  notes,
  ...answerAreaProps
}: TestRunningProps) {
  const showNotes =
    question.part === 2 &&
    notes.trim() !== "" &&
    (step === "prep" ||
      step === "ready" ||
      recorder.phase === "recording" ||
      recorder.phase === "transcribing");

  return (
    <div className="min-h-screen bg-paper">
      <header className="no-print sticky top-0 z-30 border-b border-line/70 bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
          <Logo compact />
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-1.5 rounded-full bg-cream px-3.5 py-1.5 text-xs font-medium text-muted ring-1 ring-line sm:inline-flex">
              <Clock size={13} aria-hidden />
              {TEST_MODES[mode].shortName} · {TEST_MODES[mode].minutes}
            </span>
            <button
              type="button"
              onClick={onQuit}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-muted transition-colors hover:bg-cream hover:text-ink"
            >
              <X size={14} aria-hidden />
              Quit test
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-20 pt-7 sm:px-8 sm:pt-9">
        <TestProgress
          questions={questions}
          currentQuestion={question}
          currentIndex={currentIndex}
          answeredCount={answeredCount}
        />

        <div className="mt-7 grid items-start gap-5 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6">
          <div>
            <QuestionCard
              question={question}
              notes={notes}
              showNotes={showNotes}
            />
          </div>

          <div>
            <AnswerArea
              question={question}
              step={step}
              recorder={recorder}
              notes={notes}
              {...answerAreaProps}
            />
          </div>
        </div>

        <p className="mt-6 text-center text-xs leading-relaxed text-muted/80">
          Take a breath. A clear, simple answer beats a perfect one you never
          start.
        </p>
      </main>
    </div>
  );
}
