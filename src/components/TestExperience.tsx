"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { useAnswerRecorder } from "@/hooks/useAnswerRecorder";
import {
  getQuestionsForMode,
  type Question,
  type TestMode,
} from "@/lib/questions";
import { countWords } from "@/lib/report-utils";
import { saveStoredReport } from "@/lib/report-store";
import type { AnswerRecord, Report } from "@/lib/types";

import { gradingErrorMessage } from "./test/assessment-error";
import { GRADING_STEPS } from "./test/constants";
import { TestGrading } from "./test/TestGrading";
import { TestRunning } from "./test/TestRunning";
import { TestSetup } from "./test/TestSetup";
import type { TestStage, TestStep } from "./test/types";

/** Stateful container that runs the test flow: setup, questions, and scoring. */
export function TestExperience() {
  const router = useRouter();
  const [stage, setStage] = useState<TestStage>("setup");
  const [mode, setMode] = useState<TestMode>("full");
  const [activeQuestions, setActiveQuestions] = useState<Question[]>(() =>
    getQuestionsForMode("full"),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [step, setStep] = useState<TestStep>("ready");
  const [notes, setNotes] = useState("");
  const [prepRemaining, setPrepRemaining] = useState(0);
  const prepEndsAtRef = useRef(0);
  const [typedText, setTypedText] = useState("");
  const [typedError, setTypedError] = useState<string | null>(null);
  const [answerError, setAnswerError] = useState<string | null>(null);
  const [gradingError, setGradingError] = useState<string | null>(null);
  const [gradingStep, setGradingStep] = useState(0);

  const question = activeQuestions[currentIndex] ?? activeQuestions[0];
  const recorder = useAnswerRecorder(question.answerSeconds);
  const isLastQuestion = currentIndex >= activeQuestions.length - 1;
  const answeredCount = answers.length;

  // Count down the Part 2 preparation minute.
  useEffect(() => {
    if (stage !== "running" || step !== "prep") return;
    const tick = () => {
      const remaining = Math.max(
        0,
        Math.ceil((prepEndsAtRef.current - Date.now()) / 1000),
      );
      setPrepRemaining(remaining);
      if (remaining <= 0) setStep("ready");
    };
    tick();
    const interval = window.setInterval(tick, 200);
    return () => window.clearInterval(interval);
  }, [stage, step]);

  // Rotate the grading status lines while the score is on its way.
  useEffect(() => {
    if (stage !== "grading" || gradingError) return;
    const interval = window.setInterval(() => {
      setGradingStep((current) => (current + 1) % GRADING_STEPS.length);
    }, 1900);
    return () => window.clearInterval(interval);
  }, [stage, gradingError]);

  const resetQuestionState = (next: Question) => {
    setStep(next.part === 2 ? "cue" : "ready");
    setNotes("");
    setPrepRemaining(0);
    setTypedText("");
    setTypedError(null);
    setAnswerError(null);
    recorder.reset();
  };

  const startTest = (selectedMode: TestMode) => {
    const questions = getQuestionsForMode(selectedMode);
    setMode(selectedMode);
    setActiveQuestions(questions);
    setAnswers([]);
    setCurrentIndex(0);
    setGradingError(null);
    setGradingStep(0);
    resetQuestionState(questions[0]);
    setStage("running");
    window.scrollTo(0, 0);
  };

  const handleQuit = () => {
    if (window.confirm("Leave this test? Your answers so far will be lost.")) {
      recorder.reset();
      router.push("/");
    }
  };

  async function runAssessment(finalAnswers: AnswerRecord[]) {
    setStage("grading");
    setGradingError(null);
    setGradingStep(0);
    window.scrollTo(0, 0);

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 95_000);

    try {
      const [response] = await Promise.all([
        fetch("/api/assess", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode, answers: finalAnswers }),
          signal: controller.signal,
        }),
        new Promise((resolve) => window.setTimeout(resolve, 1200)),
      ]);

      let data: { report?: Report; error?: string } | null = null;
      try {
        data = (await response.json()) as { report?: Report; error?: string };
      } catch {
        data = null;
      }
      if (!response.ok || !data?.report) {
        throw new Error(
          data?.error || "We could not score your test. Please try again.",
        );
      }

      const saved = saveStoredReport({
        report: data.report,
        answers: finalAnswers,
      });
      if (!saved) {
        throw new Error(
          "Your report could not be saved in this browser. Check that site storage is enabled, then try again.",
        );
      }
      router.push("/report");
    } catch (error) {
      setGradingError(gradingErrorMessage(error));
    } finally {
      window.clearTimeout(timeout);
    }
  }

  const completeAnswer = (record: AnswerRecord) => {
    const nextAnswers = [...answers, record];
    setAnswers(nextAnswers);
    if (isLastQuestion) {
      void runAssessment(nextAnswers);
      return;
    }
    const nextIndex = currentIndex + 1;
    const nextQuestion = activeQuestions[nextIndex];
    setCurrentIndex(nextIndex);
    resetQuestionState(nextQuestion);
    window.scrollTo(0, 0);
  };

  const handleTranscriptChange = (value: string) => {
    recorder.setTranscript(value);
    setAnswerError(null);
  };

  const handleTypedTextChange = (value: string) => {
    setTypedText(value);
    setTypedError(null);
  };

  const handleSaveReview = () => {
    const clean = recorder.transcript.replace(/\s+/g, " ").trim();
    if (countWords(clean) < 5) {
      setAnswerError(
        "Add at least 5 words so we can score your answer. Re-record, or fill in the transcript box.",
      );
      return;
    }
    const meta = recorder.meta;
    completeAnswer({
      questionId: question.id,
      transcript: clean,
      durationSec: meta?.durationSec ?? 0,
      source: "voice",
      stt: meta?.stt ?? "browser",
      confidence: meta?.confidence ?? null,
    });
  };

  const handleSaveTyped = () => {
    const clean = typedText.replace(/\s+/g, " ").trim();
    if (countWords(clean) < 5) {
      setTypedError("Write at least 5 words so we can score your answer.");
      return;
    }
    completeAnswer({
      questionId: question.id,
      transcript: clean,
      durationSec: 0,
      source: "typed",
      stt: "typed",
      confidence: null,
    });
  };

  const handleStartPrep = () => {
    const seconds = question.prepSeconds || 60;
    prepEndsAtRef.current = Date.now() + seconds * 1000;
    setPrepRemaining(seconds);
    setStep("prep");
  };

  const beginTyped = () => {
    setTypedText("");
    setTypedError(null);
    setAnswerError(null);
    setStep("typed");
  };

  const handleBackToSpeaking = () => setStep("ready");

  const handleStartRecording = () => {
    setAnswerError(null);
    void recorder.startRecording();
  };

  const handleRerecord = () => {
    setAnswerError(null);
    recorder.reset();
    setStep("ready");
  };

  if (stage === "setup") {
    return (
      <TestSetup mode={mode} onSelectMode={setMode} onStart={startTest} />
    );
  }

  if (stage === "grading") {
    return (
      <TestGrading
        gradingError={gradingError}
        gradingStep={gradingStep}
        questionCount={activeQuestions.length}
        onRetry={() => void runAssessment(answers)}
      />
    );
  }

  return (
    <TestRunning
      mode={mode}
      questions={activeQuestions}
      question={question}
      currentIndex={currentIndex}
      answeredCount={answeredCount}
      step={step}
      recorder={recorder}
      notes={notes}
      prepRemaining={prepRemaining}
      typedText={typedText}
      typedError={typedError}
      answerError={answerError}
      isLastQuestion={isLastQuestion}
      onQuit={handleQuit}
      onNotesChange={setNotes}
      onStartPrep={handleStartPrep}
      onBackToSpeaking={handleBackToSpeaking}
      onBeginTyped={beginTyped}
      onTypedTextChange={handleTypedTextChange}
      onTranscriptChange={handleTranscriptChange}
      onSaveTyped={handleSaveTyped}
      onSaveReview={handleSaveReview}
      onRerecord={handleRerecord}
      onStartRecording={handleStartRecording}
    />
  );
}
