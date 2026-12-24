"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, X } from "lucide-react";

import { LanguageToggle } from "@/components/LanguageToggle";
import { Logo } from "@/components/Logo";
import { useExaminerVoice } from "@/hooks/useExaminerVoice";
import { useI18n } from "@/lib/i18n/provider";
import type { Question, TestMode } from "@/lib/questions";

import { AnswerArea, type AnswerAreaProps } from "./AnswerArea";
import { QuestionCard } from "./QuestionCard";
import { TestProgress } from "./TestProgress";

export interface TestRunningProps extends AnswerAreaProps {
  mode: TestMode;
  /** True when the candidate answers in typing mode, so timing labels say untimed. */
  untimed?: boolean;
  testTitle?: string;
  questions: Question[];
  currentIndex: number;
  answeredCount: number;
  onQuit: () => void;
}

interface WakeLockLike {
  release: () => Promise<void>;
}

/** Active test screen with progress, question card, and answer area. */
export function TestRunning({
  mode,
  untimed = false,
  testTitle,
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
  const { t } = useI18n();
  const { supported, speaking, speak, stop, prefetch } = useExaminerVoice();
  const [questionVisible, setQuestionVisible] = useState(false);
  const answerRef = useRef<HTMLDivElement>(null);
  const prevIndexRef = useRef(currentIndex);
  const prevPanelRef = useRef(`${step}:${recorder.phase}`);

  // On phones, scroll the answer panel into view when its state changes, so
  // the stop button or the transcript is not left below the screen.
  useEffect(() => {
    const panel = `${step}:${recorder.phase}`;
    const questionChanged = prevIndexRef.current !== currentIndex;
    prevIndexRef.current = currentIndex;
    const panelChanged = prevPanelRef.current !== panel;
    prevPanelRef.current = panel;
    if (questionChanged || !panelChanged) return;
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    answerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [currentIndex, step, recorder.phase]);

  // The examiner reads each new question aloud. Questions stay hidden unless opened.
  // The next question gets its signed audio link early, so its MP3 can start at once.
  useEffect(() => {
    if (!supported) return;
    const next = questions[currentIndex + 1];
    if (next) prefetch(next);
    speak(question);
  }, [question, questions, currentIndex, supported, prefetch, speak]);

  // Stop the examiner voice before the microphone records.
  useEffect(() => {
    if (recorder.phase === "recording" || recorder.phase === "transcribing") {
      stop();
    }
  }, [recorder.phase, stop]);

  // Keep the screen awake while the test is running.
  useEffect(() => {
    const wakeLock = (
      navigator as unknown as {
        wakeLock?: { request: (type: "screen") => Promise<WakeLockLike> };
      }
    ).wakeLock;
    if (!wakeLock) return;
    let sentinel: WakeLockLike | null = null;
    let released = false;
    const request = async () => {
      try {
        if (document.visibilityState !== "visible" || released) return;
        sentinel = await wakeLock.request("screen");
      } catch {
        // Wake Lock is optional.
      }
    };
    void request();
    const onVisibility = () => {
      if (document.visibilityState === "visible" && !sentinel && !released) {
        void request();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      released = true;
      document.removeEventListener("visibilitychange", onVisibility);
      if (sentinel) {
        void sentinel.release().catch(() => {});
      }
    };
  }, []);

  // Part 2 notes stay faintly visible as a reference after the cue panel.
  const showNotes = question.part === 2 && notes.trim() !== "" && step !== "cue";

  return (
    <div className="min-h-screen bg-paper">
      <header className="no-print sticky top-0 z-30 border-b border-line/70 bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-[64px] max-w-6xl items-center justify-between gap-3 px-5 sm:h-[68px] sm:px-8">
          <Logo compact />
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />
            <span className="hidden max-w-[260px] items-center gap-1.5 rounded-full bg-cream px-3.5 py-1.5 text-xs font-medium text-muted ring-1 ring-line sm:inline-flex">
              <Clock size={13} aria-hidden />
              <span className="truncate">
                {testTitle ? `${testTitle} · ` : ""}
                {mode === "full"
                  ? t("setup.modeFullShort")
                  : t("setup.modeQuickShort")}
              </span>
            </span>
            <button
              type="button"
              onClick={onQuit}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-semibold text-muted transition-colors hover:bg-cream hover:text-ink"
            >
              <X size={14} aria-hidden />
              {t("run.quit")}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-20 pt-6 sm:px-8 sm:pt-8">
        <TestProgress
          questions={questions}
          currentQuestion={question}
          currentIndex={currentIndex}
          answeredCount={answeredCount}
        />

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6">
          <div>
            <QuestionCard
              question={question}
              untimed={untimed}
              notes={notes}
              showNotes={showNotes}
              questionVisible={questionVisible}
              speechSupported={supported}
              examinerSpeaking={speaking}
              onToggleQuestion={() => setQuestionVisible((current) => !current)}
              onSpeak={() => (speaking ? stop() : speak(question))}
            />
          </div>

          <div ref={answerRef} className="scroll-mt-20">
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
          {t("run.breath")}
        </p>
      </main>
    </div>
  );
}
