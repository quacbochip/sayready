import type { useAnswerRecorder } from "@/hooks/useAnswerRecorder";

/** Top-level screen shown by the test experience. */
export type TestStage = "setup" | "running" | "grading";

/** Answer step for the current question. */
export type TestStep = "cue" | "prep" | "ready" | "typed";

/** State and actions returned by the answer recorder hook. */
export type AnswerRecorderState = ReturnType<typeof useAnswerRecorder>;
