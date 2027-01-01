"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { useAnswerRecorder } from "@/hooks/useAnswerRecorder";
import { notifyTimerEnd } from "@/lib/audio";
import { clientIdHeaders } from "@/lib/client-id";
import { logClientError, setErrorSessionId } from "@/lib/client-errors";
import type { Lang } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import {
  clearPendingAssessment,
  readPendingAssessment,
  savePendingAssessment,
  type PendingAssessment,
} from "@/lib/pending-assessment";
import { createScoringGate, createTestSession } from "@/lib/test-session";
import { hardAnswerSeconds } from "@/lib/test-machine";
import type { Question, TestMode } from "@/lib/questions";
import {
  pickRetakeTestId,
  quickQuestionsForTest,
  type PublicTest,
} from "@/lib/tests/schema";
import { countWords } from "@/lib/report-utils";
import { captureEvent } from "@/lib/analytics";
import { saveStoredReport } from "@/lib/report-store";
import {
  readSetupPreferences,
  saveSetupPreferences,
  type AnswerInputMode,
  type SetupPreferences,
} from "@/lib/setup-preferences";
import {
  clearTeacherAudio,
  uploadTeacherAudio,
} from "@/lib/teacher-audio-client";
import {
  clearTestDraft,
  readTestDraft,
  saveTestDraft,
  type TestDraft,
} from "@/lib/test-draft";
import { turnstileHeaders } from "@/lib/turnstile/client";
import type { AnswerRecord, Report } from "@/lib/types";

import { gradingErrorMessage } from "./test/assessment-error";
import { GRADING_STEP_COUNT } from "./test/constants";
import { TestGrading } from "./test/TestGrading";
import { TestRunning } from "./test/TestRunning";
import { TestSetup } from "./test/TestSetup";
import type { TestStage, TestStep } from "./test/types";

type InputMode = AnswerInputMode;

/** Waits before the next status check. Returns early when the tab is visible again. */
function waitForNextPoll(ms: number): Promise<void> {
  return new Promise((resolve) => {
    let timer = 0;
    const finish = () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      resolve();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") finish();
    };
    timer = window.setTimeout(finish, ms);
    document.addEventListener("visibilitychange", onVisible);
  });
}

/** Everything needed to score one finished test. */
interface ScoringInput {
  mode: TestMode;
  testId: string;
  testTitle: string;
  questions: Question[];
  answers: AnswerRecord[];
  lang: Lang;
}

/** Saves one setup choice change and keeps the other saved choices. */
function patchPreferences(patch: Partial<SetupPreferences>): void {
  saveSetupPreferences({ ...readSetupPreferences(), ...patch });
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
  const [inputMode, setInputMode] = useState<InputMode>("voice");
  const [handsFree, setHandsFree] = useState<boolean>(true);
  const [teacherReview, setTeacherReview] = useState(false);
  const [micFallbackTyping, setMicFallbackTyping] = useState(false);
  const [draft, setDraft] = useState<TestDraft | null>(null);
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
  // Created on the client only (first interaction or effect), never during prerender.
  const sessionRef = useRef<ReturnType<typeof createTestSession> | null>(null);
  const scoringGateRef = useRef(createScoringGate());
  const retakeRef = useRef(false);
  const currentSession = () => {
    if (!sessionRef.current) {
      sessionRef.current = createTestSession();
      setErrorSessionId(sessionRef.current.sessionId);
    }
    return sessionRef.current;
  };

  const loadTests = async () => {
    try {
      const loaded = await fetchActiveTests();
      setTests(loaded);
      setTestsError(null);
      const prefs = readSetupPreferences();
      setSelectedTestId((current) => {
        if (loaded.some((test) => test.id === current)) return current;
        if (prefs.testId && loaded.some((test) => test.id === prefs.testId)) {
          return prefs.testId;
        }
        return loaded[0]?.id ?? "";
      });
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
        const prefs = readSetupPreferences();
        let requestedTest = "";
        let resolvedMode: TestMode = prefs.mode;
        try {
          const params = new URLSearchParams(window.location.search);
          if (params.get("mode") === "quick") resolvedMode = "quick";
          requestedTest = params.get("test") ?? "";
          retakeRef.current = params.get("retake") === "1";
        } catch {
          // Ignore a missing location.
        }
        let resolvedTestId =
          requestedTest && loaded.some((test) => test.id === requestedTest)
            ? requestedTest
            : prefs.testId && loaded.some((test) => test.id === prefs.testId)
              ? prefs.testId
              : (loaded[0]?.id ?? "");
        if (retakeRef.current) {
          // A retake moves to another test of the same subject, so the topics vary.
          const varied = pickRetakeTestId(loaded, resolvedTestId);
          if (varied !== resolvedTestId) {
            resolvedTestId = varied;
            try {
              const url = new URL(window.location.href);
              url.searchParams.delete("retake");
              url.searchParams.delete("test");
              window.history.replaceState(
                null,
                "",
                `${url.pathname}${url.search}`,
              );
            } catch {
              // The setup screen still shows the new test if the URL stays.
            }
          }
        }
        setMode(resolvedMode);
        setTests(loaded);
        setTestsError(null);
        setSelectedTestId(resolvedTestId);
        patchPreferences({ mode: resolvedMode, testId: resolvedTestId });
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
  // Voice answers get the soft limit plus a 5-second grace. Part 2 keeps 2 min.
  const recorder = useAnswerRecorder(
    question ? hardAnswerSeconds(question.answerSeconds, question.part) : 30,
    lang,
    { handsFree },
  );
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

  // Save the unfinished test after each change, so a reload can resume it.
  useEffect(() => {
    if (stage !== "running" || !activeTest) return;
    const timer = window.setTimeout(() => {
      saveTestDraft({
        savedAt: Date.now(),
        mode,
        testId: activeTest.id,
        testTitle: activeTest.title,
        questions: activeQuestions,
        answers,
        currentIndex,
        typedText,
        notes,
        inputMode,
        handsFree,
        teacherReview,
        lang,
      });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [
    stage,
    activeTest,
    activeQuestions,
    mode,
    answers,
    currentIndex,
    typedText,
    notes,
    inputMode,
    handsFree,
    teacherReview,
    lang,
  ]);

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
        setStep(inputMode === "typed" ? "typed" : "ready");
      }
    };
    tick();
    const interval = window.setInterval(tick, 200);
    return () => window.clearInterval(interval);
  }, [stage, step, inputMode]);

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
    patchPreferences({ inputMode: next });
  };

  const chooseHandsFree = (next: boolean) => {
    setHandsFree(next);
    patchPreferences({ handsFree: next });
  };

  const selectMode = (next: TestMode) => {
    setMode(next);
    patchPreferences({ mode: next });
  };

  const selectTest = (id: string) => {
    setSelectedTestId(id);
    patchPreferences({ testId: id });
  };

  const selectTeacherReview = (value: boolean) => {
    setTeacherReview(value);
    patchPreferences({ teacherReview: value });
  };

  const resetQuestionState = (next: Question, mode: InputMode = inputMode) => {
    // Part 2 always shows the preparation step, in typing mode too.
    const typedPrep = mode === "typed" && next.part === 2;
    if (typedPrep) {
      const seconds = next.prepSeconds || 60;
      prepEndsAtRef.current = Date.now() + seconds * 1000;
      setPrepRemaining(seconds);
    } else {
      setPrepRemaining(0);
    }
    setStep(
      typedPrep
        ? "prep"
        : mode === "typed"
          ? "typed"
          : next.part === 2
            ? "cue"
            : "ready",
    );
    setNotes("");
    setPrepRemaining(typedPrep ? next.prepSeconds || 60 : 0);
    setTypedText("");
    setTypedError(null);
    setAnswerError(null);
    recorder.reset();
  };

  const beginFreshSession = () => {
    scoringGateRef.current.reset();
    const session = createTestSession();
    sessionRef.current = session;
    setErrorSessionId(session.sessionId);
    return session;
  };

  const startTest = (selectedMode: TestMode, forcedInputMode?: InputMode) => {
    const test =
      tests.find((item) => item.id === selectedTestId) ?? tests[0] ?? null;
    if (!test) return;
    const questions =
      selectedMode === "quick"
        ? quickQuestionsForTest(test.questions)
        : test.questions;
    if (questions.length === 0) return;
    const nextInputMode = forcedInputMode ?? inputMode;
    if (forcedInputMode) chooseInputMode(forcedInputMode);
    // Every start or retake is a fresh session with its own submission id.
    const session = beginFreshSession();
    setMode(selectedMode);
    setActiveTest({ id: test.id, title: test.title });
    setActiveQuestions(questions);
    setAnswers([]);
    setCurrentIndex(0);
    setGradingError(null);
    setGradingStep(0);
    setGradingQueuePosition(null);
    clearTeacherAudio();
    clearTestDraft();
    setDraft(null);
    setMicFallbackTyping(false);
    teacherUploadsRef.current = [];
    patchPreferences({ mode: selectedMode, testId: test.id });
    if (nextInputMode === "voice") {
      // Ask for microphone access on this tap, before the first question ends.
      void recorder.warmUpMicrophone();
    }
    resetQuestionState(questions[0], nextInputMode);
    setStage("running");
    captureEvent(
      selectedMode === "quick" ? "quick_started" : "mock_started",
      { mode: selectedMode, sessionId: session.sessionId },
    );
    if (retakeRef.current) {
      retakeRef.current = false;
      captureEvent("retake_started", {
        mode: selectedMode,
        testId: test.id,
        sessionId: session.sessionId,
      });
    }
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
      clearTestDraft();
      setDraft(null);
      router.push("/");
    }
  };

  const resumeDraft = () => {
    if (!draft) return;
    const current = draft.questions[draft.currentIndex];
    if (!current) return;
    setMode(draft.mode);
    setActiveTest({ id: draft.testId, title: draft.testTitle });
    setActiveQuestions(draft.questions);
    setAnswers(draft.answers);
    setCurrentIndex(draft.currentIndex);
    setInputMode(draft.inputMode);
    setHandsFree(draft.handsFree);
    setTeacherReview(draft.teacherReview);
    setNotes(draft.notes);
    setTypedText(draft.typedText);
    setTypedError(null);
    setAnswerError(null);
    setPrepRemaining(0);
    setStep(
      draft.inputMode === "typed"
        ? "typed"
        : current.part === 2
          ? "cue"
          : "ready",
    );
    recorder.reset();
    setDraft(null);
    setStage("running");
    patchPreferences({
      mode: draft.mode,
      testId: draft.testId,
      inputMode: draft.inputMode,
      handsFree: draft.handsFree,
      teacherReview: draft.teacherReview,
    });
    window.scrollTo(0, 0);
  };

  const discardDraft = () => {
    clearTestDraft();
    setDraft(null);
  };

  async function runAssessment(input: ScoringInput, resume?: PendingAssessment) {
    if (!input.testId) return;
    const session = currentSession();
    setErrorSessionId(session.sessionId);
    // Idempotent per session: a double tap cannot send or score twice.
    if (!scoringGateRef.current.tryStart(session.sessionId)) {
      return;
    }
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
      submissionId: session.submissionId,
      jobId: null,
      createdAt: Date.now(),
      mode: input.mode,
      testId: input.testId,
      testTitle: input.testTitle,
      questions: input.questions,
      answers: input.answers,
      lang: input.lang,
    };
    setErrorSessionId(session.sessionId);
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

      // There is no time limit: keep checking in the background until the
      // server returns the report or an error.
      while (!stopped()) {
        if (!jobId) {
          jobId = await requestJob();
          if (stopped() || !jobId) return;
          remember({ ...pending, jobId, createdAt: Date.now() });
        }
        const activeJobId = jobId;
        await waitForNextPoll(3000);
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
      }

      if (stopped()) return;
      if (!report) throw new Error(t("error.scoreGeneric"));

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
      clearTestDraft();
      scoringRef.current = null;
      captureEvent("mock_completed", {
        mode: input.mode,
        sessionId: session.sessionId,
      });
      router.push("/report");
    } catch (error) {
      if (stopped()) return;
      logClientError(error, { area: "scoring" });
      // A reload after an error starts fresh; the retry button below still
      // uses this submission from memory.
      clearPendingAssessment();
      setGradingError(gradingErrorMessage(error, t));
    } finally {
      scoringGateRef.current.finish(session.sessionId);
      if (assessmentAbortRef.current === controller) {
        assessmentAbortRef.current = null;
      }
    }
  }

  // If the page was reloaded while a test was being scored, pick the saved
  // submission up again instead of sending a new one.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      currentSession();
      const prefs = readSetupPreferences();
      setHandsFree(prefs.handsFree);
      setTeacherReview(prefs.teacherReview);
      setInputMode(prefs.inputMode);
      const pending = readPendingAssessment();
      if (pending) {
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
        return;
      }
      setDraft(readTestDraft());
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
      clearTestDraft();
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
    if (step === "prep") return;
    const seconds = question.prepSeconds || 60;
    prepEndsAtRef.current = Date.now() + seconds * 1000;
    setPrepRemaining(seconds);
    setStep("prep");
  };

  /** Switches to typing without losing what the candidate already answered. */
  const beginTyped = () => {
    chooseInputMode("typed");
    if (recorder.errorKind !== null) setMicFallbackTyping(true);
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
    setMicFallbackTyping(false);
    chooseInputMode("voice");
    setStep("ready");
  };

  /** Ends the Part 2 prep step: speaking in voice mode, writing in typing mode. */
  const handleSkipPrep = () => {
    if (inputMode === "typed") {
      setStep("typed");
      return;
    }
    handleBackToSpeaking();
  };

  const handleStartRecording = () => {
    setMicFallbackTyping(false);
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
        resume={
          draft
            ? {
                title: draft.testTitle,
                answered: draft.answers.length,
                total: draft.questions.length,
                questionNumber: draft.currentIndex + 1,
              }
            : null
        }
        onSelectMode={selectMode}
        onSelectTest={selectTest}
        onSelectHandsFree={chooseHandsFree}
        onSelectTeacherReview={selectTeacherReview}
        onResumeDraft={resumeDraft}
        onDiscardDraft={discardDraft}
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
      typedMode={inputMode === "typed"}
      micFallbackTyping={micFallbackTyping}
      untimed={inputMode === "typed" && mode === "quick"}
      testTitle={activeTest?.title}
      questions={activeQuestions}
      answers={answers}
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
      onSkipPrep={handleSkipPrep}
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
