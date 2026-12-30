/** Explicit states and guards for the one-screen speaking test. */

/** States of the speaking test flow. */
export type TestPhase =
  | "idle"
  | "examiner_speaking"
  | "waiting_to_record"
  | "recording"
  | "transcribing"
  | "got_it"
  | "next_question"
  | "prep"
  | "mic_blocked"
  | "mic_prompt"
  | "error"
  | "scoring"
  | "report";

/** Ordered main path of one spoken question. */
export const MAIN_FLOW: readonly TestPhase[] = [
  "idle",
  "examiner_speaking",
  "waiting_to_record",
  "recording",
  "transcribing",
  "got_it",
  "next_question",
  "scoring",
  "report",
];

const ALLOWED_TRANSITIONS: Record<TestPhase, readonly TestPhase[]> = {
  idle: [
    "idle",
    "examiner_speaking",
    "waiting_to_record",
    "recording",
    "prep",
    "mic_blocked",
    "mic_prompt",
    "error",
    "scoring",
  ],
  examiner_speaking: [
    "examiner_speaking",
    "waiting_to_record",
    "prep",
    "mic_blocked",
    "mic_prompt",
    "error",
    "idle",
  ],
  waiting_to_record: [
    "waiting_to_record",
    "recording",
    "prep",
    "mic_blocked",
    "mic_prompt",
    "error",
    "idle",
  ],
  recording: ["recording", "transcribing", "mic_blocked", "error", "idle"],
  transcribing: ["transcribing", "got_it", "mic_blocked", "error", "idle"],
  got_it: ["got_it", "next_question", "recording", "mic_blocked", "mic_prompt", "idle", "error"],
  next_question: [
    "next_question",
    "examiner_speaking",
    "waiting_to_record",
    "prep",
    "mic_prompt",
    "idle",
    "recording",
    "scoring",
  ],
  prep: ["prep", "waiting_to_record", "examiner_speaking", "mic_blocked", "mic_prompt", "error", "idle"],
  mic_blocked: ["mic_blocked", "mic_prompt", "waiting_to_record", "recording", "examiner_speaking", "idle"],
  mic_prompt: ["mic_prompt", "mic_blocked", "waiting_to_record", "recording", "examiner_speaking", "idle"],
  error: ["error", "idle", "examiner_speaking", "waiting_to_record", "recording", "mic_blocked", "mic_prompt"],
  scoring: ["scoring", "report", "error", "idle"],
  report: ["report", "idle"],
};

/** True when the flow may move from one phase to the next. */
export function canTransition(from: TestPhase, to: TestPhase): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

/** Recovery action the screen always offers in a waiting state. */
export type RecoveryAction = "none" | "stop_voice" | "type_instead" | "retry_mic" | "next" | "retry_scoring";

/** Picks the visible recovery action for a phase. */
export function recoveryActionFor(phase: TestPhase): RecoveryAction {
  switch (phase) {
    case "examiner_speaking":
      return "stop_voice";
    case "mic_blocked":
    case "mic_prompt":
      return "retry_mic";
    case "error":
      return "type_instead";
    case "scoring":
      return "retry_scoring";
    case "got_it":
    case "next_question":
      return "next";
    default:
      return "none";
  }
}

/** Base safety timeouts (ms) for a phase. Examiner speech uses a text estimate. */
export const PHASE_TIMEOUTS_MS: Record<TestPhase, number> = {
  idle: 0,
  examiner_speaking: 20_000,
  waiting_to_record: 12_000,
  recording: 130_000,
  transcribing: 50_000,
  got_it: 0,
  next_question: 15_000,
  prep: 61_000,
  mic_blocked: 0,
  mic_prompt: 0,
  error: 0,
  scoring: 60_000,
  report: 0,
};

/** Longest wait for the report before the screen offers a retry. */
export const SCORING_TIMEOUT_MS = 60_000;

/** How long after the soft limit a voice or typed answer hard-stops. */
export const ANSWER_GRACE_SECONDS = 5;

/** Seconds the "Got it" transcript stays before the next question auto-plays. */
export const GOT_IT_AUTO_ADVANCE_MS = 2500;

const WORDS_PER_SECOND = 2.4;

/** Rough spoken length of examiner text in milliseconds. */
export function speechEstimateMs(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words === 0) return 1200;
  return Math.max(1200, Math.round((words / WORDS_PER_SECOND) * 1000 + 800));
}

/** Watchdog for one spoken line: expected length plus three seconds. */
export function speechWatchdogMs(text: string): number {
  return speechEstimateMs(text) + 3000;
}

/** Resolves true when the promise finishes in time, false on timeout. */
export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
): Promise<{ ok: boolean; value?: T }> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    const result = await Promise.race([
      promise.then((value) => ({ ok: true as const, value })),
      new Promise<{ ok: false }>((resolve) => {
        timer = setTimeout(() => resolve({ ok: false }), timeoutMs);
      }),
    ]);
    return result;
  } finally {
    if (timer !== null) clearTimeout(timer);
  }
}

/** Max answer seconds for a question, including the soft-limit grace. */
export function hardAnswerSeconds(answerSeconds: number, part: number): number {
  return part === 2 ? answerSeconds : answerSeconds + ANSWER_GRACE_SECONDS;
}

/** True once the answer passed the soft limit and should ask to wrap up. */
export function isWrapUpTime(elapsed: number, answerSeconds: number): boolean {
  return answerSeconds > 0 && elapsed >= answerSeconds;
}
