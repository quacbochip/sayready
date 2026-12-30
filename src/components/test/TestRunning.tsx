"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Clock, Eye, EyeOff, X } from "lucide-react";

import { useExaminerVoice } from "@/hooks/useExaminerVoice";
import { captureEvent } from "@/lib/analytics";
import { notifyTurnStart, notifyWrapUp } from "@/lib/audio";
import { examinerText } from "@/lib/examiner-text";
import {
  ANSWER_START_DELAY_MS,
  PART2_PREP_LINE,
  PART2_SPEAK_LINE,
  PART2_QUESTION_PAUSE_MS,
  RERECORD_START_DELAY_MS,
} from "@/lib/hands-free";
import { useI18n } from "@/lib/i18n/provider";
import type { Question, TestMode } from "@/lib/questions";
import { countWords, formatTime } from "@/lib/report-utils";
import type { AnswerRecord } from "@/lib/types";
import {
  GOT_IT_AUTO_ADVANCE_MS,
  hardAnswerSeconds,
  speechWatchdogMs,
  withTimeout,
  type TestPhase,
} from "@/lib/test-machine";

import { ControlBar } from "./ControlBar";
import { ExaminerOrb, type OrbState, type OrbTimer } from "./ExaminerOrb";
import { TranscriptPanel } from "./TranscriptPanel";
import type { AnswerRecorderState, TestStep } from "./types";
import { Logo } from "@/components/Logo";

export interface TestRunningProps {
  mode: TestMode;
  /** True when the candidate answers by typing. */
  typedMode?: boolean;
  /** True when typing is the fallback after a microphone error. */
  micFallbackTyping?: boolean;
  /** True only for typing in quick practice; the full mock keeps the timer. */
  untimed?: boolean;
  testTitle?: string;
  questions: Question[];
  answers: AnswerRecord[];
  question: Question;
  currentIndex: number;
  answeredCount: number;
  step: TestStep;
  recorder: AnswerRecorderState;
  handsFree: boolean;
  notes: string;
  prepRemaining: number;
  typedText: string;
  typedError: string | null;
  answerError: string | null;
  isLastQuestion: boolean;
  onQuit: () => void;
  onNotesChange: (value: string) => void;
  onStartPrep: () => void;
  onBackToSpeaking: () => void;
  onBeginTyped: () => void;
  onTypedTextChange: (value: string) => void;
  onTranscriptChange: (value: string) => void;
  onSaveTyped: () => void;
  onSaveReview: () => void;
  onRerecord: () => void;
  onStartRecording: () => void;
  onSkipPrep: () => void;
}

interface WakeLockLike {
  release: () => Promise<void>;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

/** One-screen natural conversation for the speaking test. */
export function TestRunning({
  mode,
  typedMode = false,
  micFallbackTyping = false,
  untimed = false,
  questions,
  answers,
  question,
  currentIndex,
  step,
  recorder,
  handsFree,
  notes,
  prepRemaining,
  typedText,
  typedError,
  answerError,
  isLastQuestion,
  onQuit,
  onNotesChange,
  onStartPrep,
  onBackToSpeaking,
  onBeginTyped,
  onTypedTextChange,
  onTranscriptChange,
  onSaveTyped,
  onSaveReview,
  onRerecord,
  onStartRecording,
  onSkipPrep,
}: TestRunningProps) {
  const { t } = useI18n();
  const { supported, speaking, say, stop, prefetch, prefetchText } =
    useExaminerVoice();

  const [hideQuestionText, setHideQuestionText] = useState(false);
  const [totalElapsed, setTotalElapsed] = useState(0);
  // Keyed UI flags: a new question resets them without extra effects.
  const [waitingKey, setWaitingKey] = useState<string | null>(null);
  const [stalledKey, setStalledKey] = useState<string | null>(null);
  const [slowKey, setSlowKey] = useState<string | null>(null);
  const [advanceKey, setAdvanceKey] = useState<string | null>(null);
  const [pausedKey, setPausedKey] = useState<string | null>(null);
  const [autoLeft, setAutoLeft] = useState<{ key: string; seconds: number } | null>(null);
  const [typedTimer, setTypedTimer] = useState<{
    key: string;
    elapsed: number;
    stopped: boolean;
  } | null>(null);

  const questionKey = `${currentIndex}:${question.id}`;
  const waitingToRecord =
    waitingKey === questionKey &&
    recorder.phase === "idle" &&
    !recorder.errorKind;
  const micStalled =
    stalledKey === questionKey &&
    recorder.phase === "idle" &&
    !recorder.errorKind;
  const transcribeSlow =
    slowKey === questionKey && recorder.phase === "transcribing";
  const advancing =
    advanceKey === questionKey && !answerError && !typedError;
  const autoPaused = pausedKey === questionKey;
  const typedElapsed =
    !untimed && typedTimer?.key === questionKey ? typedTimer.elapsed : 0;
  const typedStopped =
    !untimed && typedTimer?.key === questionKey ? typedTimer.stopped : false;
  const autoActive =
    recorder.phase === "review" &&
    step !== "typed" &&
    handsFree &&
    !autoPaused &&
    countWords(recorder.transcript) >= 5;
  const autoNextSeconds = autoActive
    ? autoLeft?.key === questionKey
      ? autoLeft.seconds
      : Math.ceil(GOT_IT_AUTO_ADVANCE_MS / 1000)
    : null;

  // Latest values for async flows and timers.
  const questionKeyRef = useRef(questionKey);
  const stepRef = useRef(step);
  const phaseRef = useRef(recorder.phase);
  const errorKindRef = useRef(recorder.errorKind);
  const transcriptRef = useRef(recorder.transcript);
  const typedTextRef = useRef(typedText);
  const handsFreeRef = useRef(handsFree);
  const untimedRef = useRef(untimed);
  const voiceSupportedRef = useRef(supported);
  const voiceSayRef = useRef(say);
  const voiceStopRef = useRef(stop);
  const stopRecordingRef = useRef(recorder.stopRecording);
  const onStartPrepRef = useRef(onStartPrep);
  const onSkipPrepRef = useRef(onSkipPrep);
  const onStartRecordingRef = useRef(onStartRecording);
  const onSaveReviewRef = useRef(onSaveReview);
  const onSaveTypedRef = useRef(onSaveTyped);
  const onRerecordRef = useRef(onRerecord);

  useEffect(() => {
    questionKeyRef.current = questionKey;
    stepRef.current = step;
    phaseRef.current = recorder.phase;
    errorKindRef.current = recorder.errorKind;
    transcriptRef.current = recorder.transcript;
    typedTextRef.current = typedText;
    handsFreeRef.current = handsFree;
    untimedRef.current = untimed;
    voiceSupportedRef.current = supported;
    voiceSayRef.current = say;
    voiceStopRef.current = stop;
    stopRecordingRef.current = recorder.stopRecording;
    onStartPrepRef.current = onStartPrep;
    onSkipPrepRef.current = onSkipPrep;
    onStartRecordingRef.current = onStartRecording;
    onSaveReviewRef.current = onSaveReview;
    onSaveTypedRef.current = onSaveTyped;
    onRerecordRef.current = onRerecord;
  });

  const genRef = useRef(0);
  const lastFlowKeyRef = useRef("");
  const stallTimerRef = useRef<number | null>(null);
  const wrapNotifiedRef = useRef(false);
  const typedWrapRef = useRef(false);
  const typedAutoSavedRef = useRef(false);
  const advancingRef = useRef(false);
  const micEventRef = useRef("");
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      genRef.current += 1;
      // Let the remounted flow (React Strict Mode) start the question again.
      lastFlowKeyRef.current = "";
      voiceStopRef.current?.();
      if (stallTimerRef.current !== null) {
        window.clearTimeout(stallTimerRef.current);
        stallTimerRef.current = null;
      }
    };
  }, []);

  // Lock page scroll: only the transcript box scrolls during the test.
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    const prevOverscroll = body.style.overscrollBehavior;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.overscrollBehavior = "none";
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
      body.style.overscrollBehavior = prevOverscroll;
    };
  }, []);

  // Header elapsed time.
  useEffect(() => {
    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      setTotalElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Keep the screen awake while the test runs.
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

  // Prefetch the next question and the fixed Part 2 examiner lines.
  useEffect(() => {
    if (!supported) return;
    const next = questions[currentIndex + 1];
    if (next) prefetch(next);
  }, [question, questions, currentIndex, supported, prefetch]);

  useEffect(() => {
    if (!handsFree || untimed || typedMode) return;
    prefetchText(PART2_PREP_LINE);
    prefetchText(PART2_SPEAK_LINE);
  }, [handsFree, untimed, typedMode, prefetchText]);

  // Stop the examiner voice before recording, transcribing or typing.
  useEffect(() => {
    if (
      recorder.phase === "recording" ||
      recorder.phase === "transcribing" ||
      step === "typed" ||
      typedMode
    ) {
      stop();
    }
  }, [recorder.phase, step, typedMode, stop]);

  // Auto-record: wait a short gap, then start the mic without a tap.
  const autoRecord = useCallback(async (gen: number, delayMs: number) => {
    if (gen !== genRef.current) return;
    if (!handsFreeRef.current || untimedRef.current) return;
    if (stepRef.current !== "ready" || phaseRef.current !== "idle") return;
    const key = questionKeyRef.current;
    setWaitingKey(key);
    notifyTurnStart();
    await sleep(delayMs);
    if (!mountedRef.current || gen !== genRef.current) {
      setWaitingKey(null);
      return;
    }
    if (!handsFreeRef.current || untimedRef.current) {
      setWaitingKey(null);
      return;
    }
    if (stepRef.current !== "ready" || phaseRef.current !== "idle") {
      setWaitingKey(null);
      return;
    }
    onStartRecordingRef.current();
    if (stallTimerRef.current !== null) {
      window.clearTimeout(stallTimerRef.current);
    }
    // If permission hangs or the mic never opens, show a recovery action.
    stallTimerRef.current = window.setTimeout(() => {
      stallTimerRef.current = null;
      if (
        mountedRef.current &&
        gen === genRef.current &&
        phaseRef.current === "idle" &&
        !errorKindRef.current
      ) {
        setWaitingKey(null);
        setStalledKey(key);
      }
    }, 12_000);
  }, []);

  // Voice flow for one question: read the question, handle Part 2, then
  // auto-start recording in hands-free mode. Every wait is generation-guarded.
  const runVoiceFlow = useCallback(
    async (gen: number, speakQuestion: boolean) => {
      const currentStep = (): TestStep => stepRef.current;
      if (currentStep() === "typed") return;
      const sayGuarded = async (text: string) => {
        if (!voiceSupportedRef.current) return;
        const result = await withTimeout(
          voiceSayRef.current(text),
          speechWatchdogMs(text) + 500,
        );
        if (!result.ok) voiceStopRef.current();
      };

      if (speakQuestion) {
        await sayGuarded(examinerText(question));
        if (gen !== genRef.current) return;
        if (currentStep() === "typed") return;
      }

      if (question.part === 2) {
        if (currentStep() === "cue" || currentStep() === "prep") {
          if (currentStep() === "cue") {
            await sleep(PART2_QUESTION_PAUSE_MS);
            if (gen !== genRef.current || currentStep() === "typed") return;
            if (currentStep() === "cue") {
              await sayGuarded(PART2_PREP_LINE);
              if (gen !== genRef.current || currentStep() === "typed") return;
              if (currentStep() === "cue") onStartPrepRef.current();
            }
          }
          // stepRef updates after the render that starts prep, so keep waiting
          // while the step is still cue or prep. The flow must not exit here:
          // it says the Part 2 line and starts auto-record once prep ends.
          while (
            gen === genRef.current &&
            (currentStep() === "cue" || currentStep() === "prep")
          ) {
            await sleep(150);
          }
          if (gen !== genRef.current || currentStep() !== "ready") return;
          await sayGuarded(PART2_SPEAK_LINE);
          if (gen !== genRef.current || currentStep() !== "ready") return;
        }
      }

      if (gen !== genRef.current) return;
      if (currentStep() !== "ready") return;
      if (!handsFreeRef.current || untimedRef.current) return;
      await autoRecord(gen, ANSWER_START_DELAY_MS);
    },
    [question, autoRecord],
  );

  // Start a new question (or switch back from typing to speaking).
  const flowKey = `${currentIndex}:${question.id}:${step === "typed" ? "typed" : "voice"}`;
  useEffect(() => {
    if (step === "typed" || typedMode) {
      lastFlowKeyRef.current = flowKey;
      genRef.current += 1;
      voiceStopRef.current?.();
      advancingRef.current = false;
      return;
    }
    if (lastFlowKeyRef.current === flowKey) return;
    lastFlowKeyRef.current = flowKey;
    genRef.current += 1;
    const gen = genRef.current;
    advancingRef.current = false;
    wrapNotifiedRef.current = false;
    void runVoiceFlow(gen, true);
  }, [flowKey, step, typedMode, runVoiceFlow]);

  // Stop the stall timer once recording starts or an error appears.
  useEffect(() => {
    if (recorder.phase === "recording" || recorder.errorKind) {
      if (stallTimerRef.current !== null) {
        window.clearTimeout(stallTimerRef.current);
        stallTimerRef.current = null;
      }
    }
  }, [recorder.phase, recorder.errorKind]);

  // After a save error, let the user fix the answer again.
  useEffect(() => {
    if (advancing && (answerError || typedError)) {
      advancingRef.current = false;
    }
  }, [advancing, answerError, typedError]);

  // Show a recovery hint if transcription takes too long.
  useEffect(() => {
    if (recorder.phase !== "transcribing") return;
    const key = questionKeyRef.current;
    const timer = window.setTimeout(() => setSlowKey(key), 15_000);
    return () => window.clearTimeout(timer);
  }, [recorder.phase, currentIndex]);

  // Microphone funnel events (no content).
  useEffect(() => {
    const key = `${currentIndex}:${question.id}`;
    if (
      recorder.phase === "recording" &&
      micEventRef.current !== `ok:${key}`
    ) {
      micEventRef.current = `ok:${key}`;
      captureEvent("mic_granted", { question: currentIndex + 1 });
    }
    if (
      recorder.errorKind &&
      recorder.errorKind !== "prompt" &&
      micEventRef.current !== `blocked:${key}`
    ) {
      micEventRef.current = `blocked:${key}`;
      captureEvent("mic_blocked", {
        question: currentIndex + 1,
        reason: recorder.errorKind,
      });
    }
  }, [recorder.phase, recorder.errorKind, currentIndex, question.id]);

  // Gentle wrap-up cue for spoken answers at the soft limit.
  useEffect(() => {
    if (question.part === 2) return;
    if (recorder.phase !== "recording") return;
    if (recorder.elapsed < question.answerSeconds) return;
    if (wrapNotifiedRef.current) return;
    wrapNotifiedRef.current = true;
    notifyWrapUp();
  }, [recorder.phase, recorder.elapsed, question.answerSeconds, question.part]);

  // Typed answers use the real test timer in the full mock. Quick typing is
  // the only untimed practice mode.
  useEffect(() => {
    typedWrapRef.current = false;
    typedAutoSavedRef.current = false;
    if (step !== "typed" || untimed) return;
    const key = questionKeyRef.current;
    const startedAt = Date.now();
    const soft = question.answerSeconds;
    const hard = hardAnswerSeconds(question.answerSeconds, question.part);
    const interval = window.setInterval(() => {
      const elapsed = (Date.now() - startedAt) / 1000;
      const capped = Math.min(elapsed, hard);
      if (elapsed >= soft && !typedWrapRef.current) {
        typedWrapRef.current = true;
        notifyWrapUp();
      }
      const hitHard = elapsed >= hard;
      if (hitHard && !typedAutoSavedRef.current) {
        typedAutoSavedRef.current = true;
        if (countWords(typedTextRef.current) >= 5 && !advancingRef.current) {
          advancingRef.current = true;
          setAdvanceKey(key);
          onSaveTypedRef.current();
        }
      }
      setTypedTimer({ key, elapsed: capped, stopped: hitHard });
    }, 200);
    return () => window.clearInterval(interval);
  }, [
    step,
    untimed,
    currentIndex,
    question.id,
    question.answerSeconds,
    question.part,
  ]);

  // Hands-free: after "Got it", auto-advance after a short pause.
  useEffect(() => {
    if (recorder.phase !== "review" || step === "typed" || !handsFree) return;
    if (autoPaused || countWords(recorder.transcript) < 5) return;
    const key = questionKeyRef.current;
    const end = Date.now() + GOT_IT_AUTO_ADVANCE_MS;
    const interval = window.setInterval(() => {
      const left = end - Date.now();
      if (left <= 0) {
        window.clearInterval(interval);
        setAutoLeft({ key, seconds: 0 });
        if (advancingRef.current) return;
        advancingRef.current = true;
        setAdvanceKey(key);
        onSaveReviewRef.current();
      } else {
        setAutoLeft({ key, seconds: Math.ceil(left / 1000) });
      }
    }, 100);
    return () => window.clearInterval(interval);
  }, [
    recorder.phase,
    recorder.transcript,
    handsFree,
    step,
    autoPaused,
    currentIndex,
  ]);

  const cancelFlow = () => {
    genRef.current += 1;
    setWaitingKey(null);
    if (stallTimerRef.current !== null) {
      window.clearTimeout(stallTimerRef.current);
      stallTimerRef.current = null;
    }
  };

  const handleMicPress = () => {
    const currentStep = (): TestStep => stepRef.current;
    if (currentStep() === "typed" || phaseRef.current === "transcribing") {
      return;
    }
    if (phaseRef.current === "recording") {
      stopRecordingRef.current();
      return;
    }
    if (currentStep() === "cue") {
      onStartPrepRef.current();
      return;
    }
    if (currentStep() === "prep") {
      onSkipPrepRef.current();
      return;
    }
    if (phaseRef.current === "review") return;
    cancelFlow();
    const gen = genRef.current;
    const key = questionKeyRef.current;
    setStalledKey(null);
    voiceStopRef.current?.();
    onStartRecordingRef.current();
    if (stallTimerRef.current !== null) {
      window.clearTimeout(stallTimerRef.current);
    }
    stallTimerRef.current = window.setTimeout(() => {
      stallTimerRef.current = null;
      if (
        mountedRef.current &&
        gen === genRef.current &&
        phaseRef.current === "idle" &&
        !errorKindRef.current
      ) {
        setWaitingKey(null);
        setStalledKey(key);
      }
    }, 12_000);
  };

  const handleRepeat = () => {
    const currentStep = (): TestStep => stepRef.current;
    if (currentStep() === "typed" || phaseRef.current !== "idle") return;
    if (currentStep() === "prep") return;
    cancelFlow();
    const gen = genRef.current;
    voiceStopRef.current?.();
    setStalledKey(null);
    setPausedKey(null);
    void runVoiceFlow(gen, true);
  };

  const handleTypeInstead = () => {
    cancelFlow();
    setPausedKey(questionKey);
    advancingRef.current = false;
    setAdvanceKey(null);
    setStalledKey(null);
    voiceStopRef.current?.();
    onBeginTyped();
  };

  const handleRerecord = () => {
    cancelFlow();
    setPausedKey(questionKey);
    advancingRef.current = false;
    setAdvanceKey(null);
    onRerecord();
    if (handsFreeRef.current && !untimedRef.current) {
      const gen = genRef.current;
      void (async () => {
        await sleep(RERECORD_START_DELAY_MS);
        if (gen !== genRef.current) return;
        await autoRecord(gen, 0);
      })();
    }
  };

  const handleTranscriptChange = (value: string) => {
    setPausedKey(questionKey);
    advancingRef.current = false;
    setAdvanceKey(null);
    onTranscriptChange(value);
  };

  const handleTypedTextChange = (value: string) => {
    setAdvanceKey(null);
    onTypedTextChange(value);
  };

  const typedWords = countWords(typedText);
  const canNext =
    step === "typed"
      ? typedWords >= 5
      : recorder.phase === "review" && countWords(recorder.transcript) >= 5;

  const handleNext = () => {
    if (advancingRef.current) return;
    if (stepRef.current === "typed") {
      if (countWords(typedTextRef.current) < 5) return;
      advancingRef.current = true;
      setAdvanceKey(questionKey);
      onSaveTypedRef.current();
      return;
    }
    if (countWords(transcriptRef.current) < 5) return;
    setPausedKey(questionKey);
    advancingRef.current = true;
    setAdvanceKey(questionKey);
    onSaveReviewRef.current();
  };

  // Permission prompt is open or was closed without an answer: ask to allow.
  const micPrompt =
    !typedMode &&
    step !== "typed" &&
    recorder.phase === "idle" &&
    (micStalled || recorder.errorKind === "prompt");
  // Only a real denial or another microphone error counts as blocked.
  const micBlocked =
    !typedMode &&
    step !== "typed" &&
    recorder.phase === "idle" &&
    recorder.errorKind !== null &&
    recorder.errorKind !== "prompt";

  // Hands-free Part 2: prep ends, the examiner says the start line, then the
  // mic opens. Hold the examiner status in that short gap so 
  // "Ready when you are." never flashes between prep and listening.
  const part2Handoff =
    !typedMode &&
    handsFree &&
    !untimed &&
    step === "ready" &&
    question.part === 2 &&
    recorder.phase === "idle" &&
    !recorder.errorKind;

  // One explicit phase for the whole screen.
  let stage: TestPhase = "idle";
  if (advancing) {
    stage = "next_question";
  } else if (step === "typed") {
    stage = recorder.phase === "transcribing" ? "transcribing" : "idle";
  } else if (step === "prep" && typedMode) {
    stage = "prep";
  } else if (recorder.phase === "recording") {
    stage = "recording";
  } else if (recorder.phase === "transcribing") {
    stage = "transcribing";
  } else if (recorder.phase === "review") {
    stage = "got_it";
  } else if (step === "prep") {
    stage = "prep";
  } else if (micPrompt) {
    stage = "mic_prompt";
  } else if (micBlocked) {
    stage = "mic_blocked";
  } else if (recorder.error) {
    stage = "error";
  } else if (waitingToRecord) {
    stage = "waiting_to_record";
  } else if (speaking || step === "cue" || part2Handoff) {
    // Keep the examiner status during short pauses between examiner lines.
    stage = "examiner_speaking";
  }

  const orbState: OrbState =
    stage === "recording"
      ? "listening"
      : stage === "transcribing" || stage === "next_question"
        ? "thinking"
        : stage === "examiner_speaking" || stage === "waiting_to_record"
          ? "speaking"
          : stage === "prep"
            ? "prep"
            : stage === "mic_prompt"
              ? "prompt"
              : stage === "mic_blocked" || stage === "error"
                ? "blocked"
                : "idle";

  const statusByStage: Partial<Record<TestPhase, string>> = {
    idle: t("run.statusIdle"),
    examiner_speaking: t("run.statusExaminer"),
    waiting_to_record: t("run.statusWaiting"),
    recording: t("run.statusListening"),
    transcribing: t("run.statusProcessing"),
    got_it: t("run.statusGotIt"),
    next_question: t("run.statusNext"),
    prep: t("run.statusPrep"),
    mic_blocked: t("run.statusBlocked"),
    mic_prompt: t("run.statusPrompt"),
    error: t("run.statusError"),
  };
  const statusText = statusByStage[stage] ?? t("run.statusIdle");

  // Timer ring for the answer (voice or typed).
  let timer: OrbTimer | null = null;
  if (step !== "typed" && recorder.phase === "recording") {
    const elapsed = recorder.elapsed;
    const soft = question.answerSeconds;
    const hard = hardAnswerSeconds(soft, question.part);
    const wrap = question.part !== 2 && elapsed >= soft;
    const remaining = Math.max(0, Math.ceil((wrap ? hard : soft) - elapsed));
    timer = {
      remaining,
      total: soft,
      wrap,
      timeUp: elapsed >= hard,
    };
  } else if (step === "typed" && !untimed) {
    const soft = question.answerSeconds;
    const hard = hardAnswerSeconds(soft, question.part);
    const wrap = typedElapsed >= soft;
    const remaining = Math.max(0, Math.ceil((wrap ? hard : soft) - typedElapsed));
    timer = {
      remaining: typedStopped ? 0 : remaining,
      total: soft,
      wrap,
      timeUp: typedStopped,
    };
  }

  const progressIndex = Math.min(currentIndex, questions.length - 1);

  return (
    <div className="fixed inset-x-0 top-0 z-40 flex h-[100dvh] w-full flex-col overflow-hidden bg-paper text-ink">
      <header className="shrink-0 border-b border-line/70 bg-paper/95 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-12 w-full max-w-6xl items-center justify-between gap-2 px-3 sm:h-14 sm:px-5">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Logo compact hideWordmarkOnMobile />
            <span className="shrink-0 rounded-full bg-sage px-2.5 py-1 text-[11px] font-bold text-ink/80">
              {t(`run.part${question.part}`)}
            </span>
          </div>

          <div
            role="group"
            aria-label={t("run.progressDots")}
            className="flex items-center gap-1.5"
          >
            {questions.map((item, index) => {
              const done = index < progressIndex;
              const active = index === progressIndex;
              return (
                <span
                  key={item.id}
                  role="img"
                  aria-label={t("run.progressDotAria", {
                    index: index + 1,
                    total: questions.length,
                  })}
                  aria-current={active ? "step" : undefined}
                  className={`h-2 rounded-full transition-all ${
                    done
                      ? "w-4 bg-ink/70"
                      : active
                        ? "w-6 bg-accent"
                        : "w-2 bg-line"
                  }`}
                />
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <span
              aria-label={t("run.elapsedAria", {
                time: formatTime(totalElapsed),
              })}
              className="inline-flex items-center gap-1 rounded-full bg-cream px-2 py-1 text-[11px] font-semibold tabular-nums text-ink/70 sm:text-xs"
            >
              <Clock size={12} aria-hidden />
              {formatTime(totalElapsed)}
            </span>
            <button
              type="button"
              onClick={() => setHideQuestionText((value) => !value)}
              aria-pressed={hideQuestionText}
              aria-label={
                hideQuestionText
                  ? t("run.showQuestionText")
                  : t("run.hideQuestionText")
              }
              title={
                hideQuestionText
                  ? t("run.showQuestionText")
                  : t("run.hideQuestionText")
              }
              className="inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full px-2 text-xs font-semibold text-ink/70 ring-1 ring-line transition-colors hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              {hideQuestionText ? (
                <Eye size={15} aria-hidden />
              ) : (
                <EyeOff size={15} aria-hidden />
              )}
              <span className="hidden lg:inline">
                {hideQuestionText
                  ? t("run.showQuestionText")
                  : t("run.hideQuestionText")}
              </span>
            </button>
            <button
              type="button"
              onClick={onQuit}
              aria-label={t("run.quit")}
              className="inline-flex h-10 items-center justify-center gap-1 rounded-full px-2.5 text-xs font-semibold text-ink/70 ring-1 ring-line transition-colors hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              <X size={15} aria-hidden />
              <span className="hidden sm:inline">{t("run.quit")}</span>
            </button>
          </div>
        </div>
      </header>

      <ExaminerOrb state={orbState} statusText={statusText} timer={timer} />

      {step === "typed" && micFallbackTyping ? (
        <div
          role="status"
          className="shrink-0 border-b border-accent/20 bg-accent-soft px-4 py-2 text-center text-xs font-semibold text-ink"
        >
          {t("typed.micUnavailable")}
        </div>
      ) : null}

      <TranscriptPanel
        questions={questions}
        answers={answers}
        currentIndex={currentIndex}
        question={question}
        step={step}
        recorder={recorder}
        notes={notes}
        prepRemaining={prepRemaining}
        typedText={typedText}
        typedError={typedError}
        answerError={answerError}
        handsFree={handsFree}
        untimed={untimed}
        typedMode={typedMode}
        hideQuestionText={hideQuestionText}
        transcribeSlow={transcribeSlow}
        micStalled={micStalled}
        typedStopped={typedStopped}
        onToggleQuestionText={() => setHideQuestionText((value) => !value)}
        onNotesChange={onNotesChange}
        onStartPrep={onStartPrep}
        onSkipPrep={onSkipPrep}
        onBeginTyped={handleTypeInstead}
        onTypedTextChange={handleTypedTextChange}
        onTranscriptChange={handleTranscriptChange}
        onStartRecording={handleMicPress}
      />

      <ControlBar
        orbState={orbState}
        step={step}
        recorderPhase={recorder.phase}
        errorKind={recorder.errorKind}
        handsFree={handsFree}
        untimed={untimed}
        isLastQuestion={isLastQuestion}
        canNext={canNext}
        autoNextSeconds={autoNextSeconds}
        micBlocked={micBlocked}
        micPrompt={micPrompt}
        waitingToRecord={waitingToRecord}
        onMicPress={handleMicPress}
        onTypeInstead={handleTypeInstead}
        onBackToSpeaking={onBackToSpeaking}
        onRepeat={handleRepeat}
        onNext={handleNext}
        onRerecord={handleRerecord}
        onStartPrep={onStartPrep}
        onSkipPrep={onSkipPrep}
      />
      <span className="sr-only" aria-live="polite">
        {mode === "quick" ? "quick practice" : "full mock"} ·{" "}
        {t("run.progressDotAria", {
          index: currentIndex + 1,
          total: questions.length,
        })}
      </span>
    </div>
  );
}
