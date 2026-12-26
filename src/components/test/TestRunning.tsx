"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, Square, Volume2, X } from "lucide-react";

import { LanguageToggle } from "@/components/LanguageToggle";
import { Logo } from "@/components/Logo";
import { useExaminerVoice } from "@/hooks/useExaminerVoice";
import {
  ANSWER_START_DELAY_MS,
  PART2_PREP_LINE,
  PART2_QUESTION_PAUSE_MS,
  PART2_SPEAK_LINE,
  RERECORD_START_DELAY_MS,
  turnStateFor,
} from "@/lib/hands-free";
import { useI18n } from "@/lib/i18n/provider";
import type { Question, TestMode } from "@/lib/questions";

import { AnswerArea, type AnswerAreaProps } from "./AnswerArea";
import { QuestionCard } from "./QuestionCard";
import { TestProgress } from "./TestProgress";
import { TurnBanner } from "./TurnBanner";
import type { TestStep } from "./types";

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

/** Active test screen with progress, turn banner, question card, and answer area. */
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
  handsFree,
  onStartPrep,
  onStartRecording,
  ...answerAreaProps
}: TestRunningProps) {
  const { t } = useI18n();
  const { supported, speaking, speak, say, stop, prefetch, prefetchText } =
    useExaminerVoice();
  const [questionVisible, setQuestionVisible] = useState(false);
  // Typing mode has no voice to read the question, so each question starts
  // visible there. This holds the one question index the reader hid.
  const [hiddenTypedIndex, setHiddenTypedIndex] = useState<number | null>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const prevIndexRef = useRef(currentIndex);
  const prevPanelRef = useRef(`${step}:${recorder.phase}`);

  // Live values for the async hands-free flow.
  const stepRef = useRef(step);
  const phaseRef = useRef(recorder.phase);
  const speakingRef = useRef(speaking);
  const flowDoneRef = useRef(false);
  const onStartPrepRef = useRef(onStartPrep);
  const onStartRecordingRef = useRef(onStartRecording);
  const speakRef = useRef(speak);
  const sayRef = useRef(say);

  // Keep the live values in step with each render for the async flow below.
  useEffect(() => {
    stepRef.current = step;
    phaseRef.current = recorder.phase;
    speakingRef.current = speaking;
    onStartPrepRef.current = onStartPrep;
    onStartRecordingRef.current = onStartRecording;
    speakRef.current = speak;
    sayRef.current = say;
  });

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
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    answerRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [currentIndex, step, recorder.phase]);

  // The examiner reads each new question aloud in tap mode. In hands-free
  // mode, the turn flow below reads it and starts the recording at the right
  // moment. The next question gets its signed audio link early either way.
  useEffect(() => {
    if (!supported) return;
    const next = questions[currentIndex + 1];
    if (next) prefetch(next);
    if (handsFree || untimed) return;
    void speakRef.current(question);
  }, [question, questions, currentIndex, supported, prefetch, handsFree, untimed]);

  // Warm the signed links for the fixed Part 2 examiner lines.
  useEffect(() => {
    if (!handsFree) return;
    prefetchText(PART2_PREP_LINE);
    prefetchText(PART2_SPEAK_LINE);
  }, [handsFree, prefetchText]);

  // Hands-free flow: listen to the question, run the Part 2 cue minute with
  // the examiner's lines, then start recording without a tap. Typing mode
  // never reads the question on its own: the reader taps Play when they want.
  useEffect(() => {
    if (!handsFree || untimed) return;
    let cancelled = false;
    flowDoneRef.current = false;
    const sleep = (ms: number) =>
      new Promise<void>((resolve) => window.setTimeout(resolve, ms));
    // Read the step again after each wait: TypeScript keeps old narrowing on
    // the ref itself, but the step can change while this flow is waiting.
    const currentStep = (): TestStep => stepRef.current;
    const run = async () => {
      try {
        await speakRef.current(question);
        if (cancelled || currentStep() === "typed") return;
        if (question.part === 2 && currentStep() === "cue") {
          await sleep(PART2_QUESTION_PAUSE_MS);
          if (cancelled || currentStep() !== "cue") return;
          await sayRef.current(PART2_PREP_LINE);
          if (cancelled || currentStep() !== "cue") return;
          onStartPrepRef.current();
          while (!cancelled && currentStep() === "prep") {
            await sleep(150);
          }
          if (cancelled || currentStep() !== "ready") return;
          await sayRef.current(PART2_SPEAK_LINE);
          if (cancelled) return;
        } else {
          await sleep(ANSWER_START_DELAY_MS);
          if (cancelled) return;
        }
        if (
          currentStep() === "ready" &&
          phaseRef.current === "idle" &&
          !speakingRef.current
        ) {
          onStartRecordingRef.current();
        }
      } finally {
        if (!cancelled) flowDoneRef.current = true;
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [handsFree, untimed, question, currentIndex]);

  // Hands-free: after a re-record, or after switching back from typing, start
  // the microphone again without a tap.
  useEffect(() => {
    if (!handsFree || untimed) return;
    if (step !== "ready" || recorder.phase !== "idle" || speaking) return;
    if (!flowDoneRef.current) return;
    const timer = window.setTimeout(() => {
      if (
        stepRef.current === "ready" &&
        phaseRef.current === "idle" &&
        !speakingRef.current
      ) {
        onStartRecordingRef.current();
      }
    }, RERECORD_START_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [handsFree, untimed, step, recorder.phase, speaking, currentIndex, question.id]);

  // Stop the examiner voice before the microphone records or typing starts.
  useEffect(() => {
    if (
      recorder.phase === "recording" ||
      recorder.phase === "transcribing" ||
      untimed
    ) {
      stop();
    }
  }, [recorder.phase, untimed, stop]);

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
  const showQuestion = untimed
    ? hiddenTypedIndex !== currentIndex
    : questionVisible;
  const toggleQuestion = () => {
    if (untimed) {
      setHiddenTypedIndex((current) =>
        current === currentIndex ? null : currentIndex,
      );
    } else {
      setQuestionVisible((current) => !current);
    }
  };
  const turn = turnStateFor({ step, phase: recorder.phase, speaking });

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
        {supported && speaking ? (
          <div className="border-t border-line/70 bg-ink text-paper">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-5 py-1.5 sm:px-8">
              <span className="flex items-center gap-1.5 text-xs font-medium text-paper/85">
                <Volume2 size={13} aria-hidden />
                {t("run.examinerSpeaking")}
              </span>
              <button
                type="button"
                onClick={stop}
                className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1 text-xs font-semibold text-ink transition-colors hover:bg-cream"
              >
                <Square size={10} fill="currentColor" aria-hidden />
                {t("run.stopVoice")}
              </button>
            </div>
          </div>
        ) : null}
      </header>

      <main id="main-content" className="mx-auto max-w-6xl px-5 pb-20 pt-6 sm:px-8 sm:pt-8">
        <TestProgress
          questions={questions}
          currentQuestion={question}
          currentIndex={currentIndex}
          answeredCount={answeredCount}
        />

        <TurnBanner turn={turn} handsFree={handsFree} />

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6">
          <div>
            <QuestionCard
              question={question}
              untimed={untimed}
              notes={notes}
              showNotes={showNotes}
              questionVisible={showQuestion}
              speechSupported={supported}
              examinerSpeaking={speaking}
              onToggleQuestion={toggleQuestion}
              onSpeak={() => {
                if (speaking) {
                  stop();
                } else {
                  void speak(question);
                }
              }}
            />
          </div>

          <div ref={answerRef} className="scroll-mt-20">
            <AnswerArea
              question={question}
              step={step}
              recorder={recorder}
              handsFree={handsFree}
              notes={notes}
              onStartPrep={onStartPrep}
              onStartRecording={onStartRecording}
              {...answerAreaProps}
            />
          </div>
        </div>

        <p className="mt-6 text-center text-xs leading-relaxed text-muted">
          {t("run.breath")}
        </p>
      </main>
    </div>
  );
}
