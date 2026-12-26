"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { useAnswerRecorder } from "@/hooks/useAnswerRecorder";
import { newSubmissionId } from "@/lib/assessment/submission-id";
import { notifyTimerEnd } from "@/lib/audio";
import { clientIdHeaders } from "@/lib/client-id";
import type { Lang } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import {
  clearPendingAssessment,
  MAX_SCORING_WAIT_MS,
  readPendingAssessment,
  savePendingAssessment,
  type PendingAssessment,
} from "@/lib/pending-assessment";
import type { Question, TestMode } from "@/lib/questions";
import { quickQuestionsForTest, type PublicTest } from "@/lib/tests/schema";
import { countWords } from "@/lib/report-utils";
import { captureEvent } from "@/lib/analytics";
import { saveStoredReport } from "@/lib/report-store";
import {
  clearTeacherAudio,
  uploadTeacherAudio,
} from "@/lib/teacher-audio-client";
import { turnstileHeaders } from "@/lib/turnstile/client";
import type { AnswerRecord, Report } from "@/lib/types";

import { gradingErrorMessage } from "./test/assessment-error";
import { GRADING_STEP_COUNT } from "./test/constants";
import { TestGrading } from "./test/TestGrading";
import { TestRunning } from "./test/TestRunning";
import { TestSetup } from "./test/TestSetup";
import type { TestStage, TestStep } from "./test/types";

type InputMode = "voice" | "typed";

/** Everything needed to score one finished test. */
interface ScoringInput {
  mode: TestMode;
  testId: string;
  testTitle: string;
  questions: Question[];
  answers: AnswerRecord[];
  lang: Lang;
}

const INPUT_MODE_KEY = "saythi:v1:answer-mode";
const ANSWER_FLOW_KEY = "saythi:v1:answer-flow";

function readHandsFree(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.sessionStorage.getItem(ANSWER_FLOW_KEY) !== "tap";
  } catch {
    return true;
  }
}

function storeHandsFree(handsFree: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      ANSWER_FLOW_KEY,
      handsFree ? "hands-free" : "tap",
    );
  } catch {
    // Storage can be blocked; the in-memory choice still works.
  }
}

function readInputMode(): InputMode {
  if (typeof window === "undefined") return "voice";
  try {
    return window.sessionStorage.getItem(INPUT_MODE_KEY) === "typed"
      ? "typed"
      : "voice";
  } catch {
    return "voice";
  }
}

function storeInputMode(mode: InputMode): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(INPUT_MODE_KEY, mode);
  } catch {
    // Storage can be blocked; the in-memory choice still works.
  }
}

async function fetchActiveTests(): Promise<PublicTest[]> {
  const response = await fetch("/api/tests", { cache: "no-store" });
  const data = (await response.json().catch(() => ({}))) as {
    tests?: PublicTest[];
    error?: string;
  };
  if (!response.ok || !Array.isArray(data.tests)) {
    throw new Error(data.error || "load_failed");
  }
  return data.tests;
}

/** Stateful container that runs the test flow: setup, questions, and scoring. */
export function TestExperience() {
  const router = useRouter();
  const { lang, t } = useI18n();
  const [stage, setStage] = useState<TestStage>("setup");
  const [mode, setMode] = useState<TestMode>("full");
  const [tests, setTests] = useState<PublicTest[]>([]);
  const [testsLoading, setTestsLoading] = useState(true);
  const [testsError, setTestsError] = useState<string | null>(null);
  const [selectedTestId, setSelectedTestId] = useState("");
  const [activeTest, setActiveTest] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [step, setStep] = useState<TestStep>("ready");
  const [inputMode, setInputMode] = useState<InputMode>(() => readInputMode());
  const [handsFree, setHandsFree] = useState<boolean>(() => readHandsFree());
  const [teacherReview, setTeacherReview] = useState(false);
  const [notes, setNotes] = useState("");
  const [prepRemaining, setPrepRemaining] = useState(0);
  const prepEndsAtRef = useRef(0);
  const teacherUploadsRef = useRef<Promise<unknown>[]>([]);
  const [typedText, setTypedText] = useState("");
  const [typedError, setTypedError] = useState<string | null>(null);
  const [answerError, setAnswerError] = useState<string | null>(null);
  const [gradingError, setGradingError] = useState<string | null>(null);
  const [gradingStep, setGradingStep] = useState(0);
  const [gradingQueuePosition, setGradingQueuePosition] = useState<
    number | null
  >(null);
  const assessmentAbortRef = useRef<AbortController | null>(null);
  const assessmentRunRef = useRef(0);
  const scoringRef = useRef<{
    input: ScoringInput;
    pending: PendingAssessment;
  } | null>(null);

  const loadTests = async () => {
    try {
      const loaded = await fetchActiveTests();
      setTests(loaded);
      setTestsError(null);
      setSelectedTestId((current) =>
        loaded.some((test) => test.id === current)
          ? current
          : (loaded[0]?.id ?? ""),
      );
    } catch {
      setTestsError(t("error.loadTests"));
    } finally {
      setTestsLoading(false);
    }
  };

  const retryLoadTests = () => {
    setTestsLoading(true);
    setTestsError(null);
    void loadTests();
  };

  useEffect(() => {
    let cancelled = false;
    fetchActiveTests()
      .then((loaded) => {
        if (cancelled) return;
        // The hero's quick-practice link opens /test?mode=quick. A retake
        // link also names the test to repeat in /test?test=...
        let requestedTest = "";
        try {
          const params = new URLSearchParams(window.location.search);
          if (params.get("mode") === "quick") setMode("quick");
          requestedTest = params.get("test") ?? "";
        } catch {
          // Ignore a missing location.
        }
        setTests(loaded);
        setTestsError(null);
        setSelectedTestId((current) => {
          if (
            requestedTest &&
            loaded.some((test) => test.id === requestedTest)
          ) {
            return requestedTest;
          }
          return loaded.some((test) => test.id === current)
            ? current
            : (loaded[0]?.id ?? "");
        });
      })
      .catch(() => {
        if (cancelled) return;
        setTestsError(t("error.loadTests"));
      })
      .finally(() => {
        if (!cancelled) setTestsLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const question = activeQuestions[currentIndex] ?? activeQuestions[0];
  const recorder = useAnswerRecorder(question?.answerSeconds ?? 30, lang, {
    handsFree,
  });
  const isLastQuestion = currentIndex >= activeQuestions.length - 1;
  const answeredCount = answers.length;

  // Next.js keeps this page hidden while another page is open. Reset the
  // test and stop any old scoring run when the page is hidden, so a retake
  // always starts fresh instead of showing the last test's grading screen.
  useLayoutEffect(() => {
    return () => {
      assessmentAbortRef.current?.abort();
      assessmentAbortRef.current = null;
      assessmentRunRef.current += 1;
      scoringRef.current = null;
      teacherUploadsRef.current = [];
      setStage("setup");
      setActiveTest(null);
      setActiveQuestions([]);
      setAnswers([]);
      setCurrentIndex(0);
      setNotes("");
      setTypedText("");
      setTypedError(null);
      setAnswerError(null);
      setPrepRemaining(0);
      setGradingError(null);
      setGradingStep(0);
      setGradingQueuePosition(null);
    };
  }, []);

  // Warn before leaving the page in the middle of a test.
  useEffect(() => {
    if (stage !== "running") return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = t("run.leaveConfirm");
      return t("run.leaveConfirm");
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [stage, t]);

  // Count down the Part 2 preparation minute.
  useEffect(() => {
    if (stage !== "running" || step !== "prep") return;
    const tick = () => {
      const remaining = Math.max(
        0,
        Math.ceil((prepEndsAtRef.current - Date.now()) / 1000),
      );
      setPrepRemaining(remaining);
      if (remaining <= 0) {
        notifyTimerEnd();
        setStep("ready");
      }
    };
    tick();
    const interval = window.setInterval(tick, 200);
    return () => window.clearInterval(interval);
  }, [stage, step]);

  // Move through the grading steps while the score is on its way.
  useEffect(() => {
    if (stage !== "grading" || gradingError) return;
    const interval = window.setInterval(() => {
      setGradingStep((current) =>
        Math.min(current + 1, GRADING_STEP_COUNT - 1),
      );
    }, 2400);
    return () => window.clearInterval(interval);
  }, [stage, gradingError]);

  const chooseInputMode = (next: InputMode) => {
    setInputMode(next);
    storeInputMode(next);
  };

  const chooseHandsFree = (next: boolean) => {
    setHandsFree(next);
    storeHandsFree(next);
  };

  const resetQuestionState = (next: Question, mode: InputMode = inputMode) => {
    setStep(mode === "typed" ? "typed" : next.part === 2 ? "cue" : "ready");
    setNotes("");
    setPrepRemaining(0);
    setTypedText("");
    setTypedError(null);
    setAnswerError(null);
    recorder.reset();
  };

  const startTest = (selectedMode: TestMode) => {
    const test =
      tests.find((item) => item.id === selectedTestId) ?? tests[0] ?? null;
    if (!test) return;
    const questions =
      selectedMode === "quick"
        ? quickQuestionsForTest(test.questions)
        : test.questions;
    if (questions.length === 0) return;
    setMode(selectedMode);
    setActiveTest({ id: test.id, title: test.title });
    setActiveQuestions(questions);
    setAnswers([]);
    setCurrentIndex(0);
    setGradingError(null);
    setGradingStep(0);
    setGradingQueuePosition(null);
    clearTeacherAudio();
    teacherUploadsRef.current = [];
    const startMode = readInputMode();
    const startHandsFree = readHandsFree();
    setInputMode(startMode);
    setHandsFree(startHandsFree);
    if (startMode === "voice" && startHandsFree) {
      // Ask for microphone access on this tap, before the first question ends.
      void recorder.warmUpMicrophone();
    }
    resetQuestionState(questions[0], startMode);
    setStage("running");
    captureEvent(
      selectedMode === "quick" ? "quick_started" : "mock_started",
      { mode: selectedMode },
    );
    window.scrollTo(0, 0);
  };

  const handleQuit = () => {
    if (window.confirm(t("run.quitConfirm"))) {
      captureEvent("test_quit", {
        mode,
        answered: answers.length,
        total: activeQuestions.length,
      });
      recorder.reset();
      clearTeacherAudio();
      router.push("/");
    }
  };

  async function runAssessment(input: ScoringInput, resume?: PendingAssessment) {
    if (!input.testId) return;
    assessmentAbortRef.current?.abort();
    const controller = new AbortController();
    assessmentAbortRef.current = controller;
    const runId = assessmentRunRef.current + 1;
    assessmentRunRef.current = runId;
    const stopped = () =>
      controller.signal.aborted || assessmentRunRef.current !== runId;
    setStage("grading");
    setGradingError(null);
    setGradingStep(0);
    setGradingQueuePosition(null);
    window.scrollTo(0, 0);

    let pending: PendingAssessment = resume ?? {
      submissionId: newSubmissionId(),
      jobId: null,
      createdAt: Date.now(),
      mode: input.mode,
      testId: input.testId,
      testTitle: input.testTitle,
      questions: input.questions,
      answers: input.answers,
      lang: input.lang,
    };
    const remember = (next: PendingAssessment) => {
      pending = next;
      scoringRef.current = { input, pending: next };
      savePendingAssessment(next);
    };
    remember(pending);

    const requestJob = async (): Promise<string | null> => {
      const bot = await turnstileHeaders("assess");
      const client = clientIdHeaders();
      const [response] = await Promise.all([
        fetch("/api/assess", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...bot, ...client },
          body: JSON.stringify({
            mode: input.mode,
            testId: input.testId,
            answers: input.answers,
            lang: input.lang,
            submissionId: pending.submissionId,
          }),
          signal: controller.signal,
        }),
        new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
      ]);
      if (stopped()) return null;

      let data: {
        jobId?: string;
        error?: string;
        code?: string;
        limit?: number;
      } | null = null;
      try {
        data = (await response.json()) as {
          jobId?: string;
          error?: string;
          code?: string;
          limit?: number;
        };
      } catch {
        data = null;
      }
      if (response.status === 429) {
        throw new Error(
          data?.code === "hourly_limit"
            ? t("grading.hourlyLimit", { limit: data.limit ?? 3 })
            : t("grading.dailyLimit", { limit: data?.limit ?? 10 }),
        );
      }
      if (response.status === 403) {
        throw new Error(t("error.botCheck"));
      }
      if (response.status === 503 && data?.error === "queue_full") {
        throw new Error(t("grading.queueFull"));
      }
      if (!response.ok || !data?.jobId) {
        throw new Error(data?.error || t("error.scoreGeneric"));
      }
      return data.jobId;
    };

    try {
      let jobId = pending.jobId;
      let report: Report | null = null;
      let networkFailures = 0;
      let jobReplaced = false;
      const deadline = Date.now() + MAX_SCORING_WAIT_MS;

      while (!stopped()) {
        if (!jobId) {
          jobId = await requestJob();
          if (stopped() || !jobId) return;
          remember({ ...pending, jobId, createdAt: Date.now() });
        }
        const activeJobId = jobId;
        await new Promise<void>((resolve) =>
          window.setTimeout(resolve, 3000),
        );
        if (stopped()) return;
        let poll: Response;
        try {
          poll = await fetch(
            `/api/assess?jobId=${encodeURIComponent(activeJobId)}`,
            { cache: "no-store", signal: controller.signal },
          );
        } catch {
          if (stopped()) return;
          networkFailures += 1;
          if (networkFailures >= 5) throw new Error(t("grading.network"));
          continue;
        }
        networkFailures = 0;
        if (poll.status === 404) {
          // The job is gone, for example after a server restart. Send the
          // same submission again; the server reuses a job it still has.
          if (jobReplaced) throw new Error(t("grading.jobLost"));
          jobReplaced = true;
          jobId = null;
          remember({ ...pending, jobId: null });
          continue;
        }
        let state: {
          status?: string;
          position?: number | null;
          report?: Report;
          error?: string;
        } | null = null;
        try {
          state = (await poll.json()) as {
            status?: string;
            position?: number | null;
            report?: Report;
            error?: string;
          };
        } catch {
          state = null;
        }
        if (!poll.ok || !state) {
          throw new Error(t("error.scoreGeneric"));
        }
        if (state.status === "done" && state.report) {
          report = state.report;
          break;
        }
        if (state.status === "error") {
          // A failed job can be sent again with the same submission id.
          remember({ ...pending, jobId: null });
          throw new Error(t("error.scoreGeneric"));
        }
        setGradingQueuePosition(
          state.status === "queued" && typeof state.position === "number"
            ? state.position
            : null,
        );
        if (Date.now() >= deadline) break;
      }

      if (stopped()) return;
      if (!report) throw new Error(t("grading.tooLong"));

      const saved = saveStoredReport({
        report,
        answers: input.answers,
      });
      if (!saved) {
        throw new Error(t("error.saveReport"));
      }
      // Make sure every saved teacher recording has a link before the report.
      await Promise.allSettled(teacherUploadsRef.current);
      if (stopped()) return;
      clearPendingAssessment();
      scoringRef.current = null;
      captureEvent("mock_completed", { mode: input.mode });
      router.push("/report");
    } catch (error) {
      if (stopped()) return;
      // A reload after an error starts fresh; the retry button below still
      // uses this submission from memory.
      clearPendingAssessment();
      setGradingError(gradingErrorMessage(error, t));
    } finally {
      if (assessmentAbortRef.current === controller) {
        assessmentAbortRef.current = null;
      }
    }
  }

  // If the page was reloaded while a test was being scored, pick the saved
  // submission up again instead of sending a new one.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const pending = readPendingAssessment();
      if (!pending) return;
      const input: ScoringInput = {
        mode: pending.mode,
        testId: pending.testId,
        testTitle: pending.testTitle,
        questions: pending.questions,
        answers: pending.answers,
        lang: pending.lang,
      };
      setMode(input.mode);
      setActiveTest({ id: input.testId, title: input.testTitle });
      setActiveQuestions(input.questions);
      setAnswers(input.answers);
      void runAssessment(input, pending);
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const completeAnswer = (record: AnswerRecord) => {
    const nextAnswers = [...answers, record];
    setAnswers(nextAnswers);
    captureEvent("question_answered", {
      mode,
      part: question.part,
      answered: nextAnswers.length,
      total: activeQuestions.length,
    });
    if (isLastQuestion) {
      // Release the browser playback copy as soon as the last answer is saved.
      recorder.reset();
      if (activeTest) {
        void runAssessment({
          mode,
          testId: activeTest.id,
          testTitle: activeTest.title,
          questions: activeQuestions,
          answers: nextAnswers,
          lang,
        });
      }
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
      setAnswerError(t("error.minWordsVoice"));
      return;
    }
    const meta = recorder.meta;
    if (teacherReview && recorder.audioBlob) {
      // Saved in the background; awaited before the report page opens.
      teacherUploadsRef.current.push(
        uploadTeacherAudio(
          recorder.audioBlob,
          question.id,
          meta?.durationSec ?? recorder.elapsed,
        ),
      );
    }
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
      setTypedError(t("error.minWordsTyped"));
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

  /** Switches to typing without losing what the candidate already answered. */
  const beginTyped = () => {
    chooseInputMode("typed");
    setTypedError(null);
    setAnswerError(null);
    if (recorder.phase === "recording") {
      const live = [recorder.liveFinal, recorder.liveInterim]
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (live) {
        setTypedText((current) => (current.trim() ? current : live));
      }
      recorder.abortRecording();
    } else if (recorder.phase === "review") {
      const spoken = recorder.transcript;
      if (spoken) {
        setTypedText((current) => (current.trim() ? current : spoken));
      }
    }
    setStep("typed");
  };

  const handleBackToSpeaking = () => {
    chooseInputMode("voice");
    setStep("ready");
  };

  const handleStartRecording = () => {
    chooseInputMode("voice");
    setAnswerError(null);
    void recorder.startRecording();
  };

  const handleRerecord = () => {
    setAnswerError(null);
    recorder.reset();
    setStep("ready");
  };

  const retryScoring = () => {
    const current = scoringRef.current;
    if (current) void runAssessment(current.input, current.pending);
  };

  if (stage === "setup" || !question) {
    return (
      <TestSetup
        mode={mode}
        tests={tests}
        selectedTestId={selectedTestId}
        loading={testsLoading}
        error={testsError}
        handsFree={handsFree}
        teacherReview={teacherReview}
        onSelectMode={setMode}
        onSelectTest={setSelectedTestId}
        onSelectHandsFree={chooseHandsFree}
        onSelectTeacherReview={setTeacherReview}
        onRetry={retryLoadTests}
        onStart={startTest}
      />
    );
  }

  if (stage === "grading") {
    return (
      <TestGrading
        gradingError={gradingError}
        gradingStep={gradingStep}
        queuePosition={gradingQueuePosition}
        questionCount={activeQuestions.length}
        onRetry={retryScoring}
      />
    );
  }

  return (
    <TestRunning
      mode={mode}
      untimed={inputMode === "typed"}
      testTitle={activeTest?.title}
      questions={activeQuestions}
      question={question}
      currentIndex={currentIndex}
      answeredCount={answeredCount}
      step={step}
      recorder={recorder}
      handsFree={handsFree}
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
