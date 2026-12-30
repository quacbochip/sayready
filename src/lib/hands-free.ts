/** Shared constants and small helpers for the hands-free test flow. */

/** Real examiner cue before the Part 2 preparation minute. */
export const PART2_PREP_LINE =
  "You have one minute to prepare. You can make some notes if you wish.";

/** Real examiner cue when the Part 2 preparation minute ends. */
export const PART2_SPEAK_LINE = "Please start speaking now.";

/** Pause between the Part 2 cue card and the preparation cue. */
export const PART2_QUESTION_PAUSE_MS = 1500;

/** Short gap between the question audio and the automatic recording start. */
export const ANSWER_START_DELAY_MS = 600;

/** Short gap before recording starts again after a re-record. */
export const RERECORD_START_DELAY_MS = 600;

/** Countdown before a hands-free answer saves itself on the review step. */
export const REVIEW_AUTO_SAVE_SECONDS = 8;

/** Volume (RMS, 0 to 1) above which a frame counts as speech. */
export const SILENCE_THRESHOLD_RMS = 0.02;

/** How long the voice must stay loud before it counts as speech. */
export const SPEECH_START_MS = 150;

/** Quiet time after speech that stops the recording (about 2.5 seconds). */
export const SILENCE_STOP_MS = 2500;

/** Stop time when the candidate says nothing at all after recording starts. */
export const NO_SPEECH_STOP_MS = 7000;

/** How often the microphone level is checked. */
export const SILENCE_POLL_MS = 100;

/** Answer steps used to pick the turn banner. */
export type TurnStep = "cue" | "prep" | "ready" | "typed";

/** Recorder phases used to pick the turn banner. */
export type TurnPhase = "idle" | "recording" | "transcribing" | "review";

/** Which side owns the current moment of the test. */
export type TurnState =
  | "examiner"
  | "prep"
  | "you-ready"
  | "you-speaking"
  | "you-review";

/**
 * Picks the turn banner for the current screen state. Returns null in typing
 * mode, where there is no spoken turn.
 */
export function turnStateFor(input: {
  step: TurnStep;
  phase: TurnPhase;
  speaking: boolean;
}): TurnState | null {
  if (input.step === "typed") return null;
  if (input.phase === "recording") return "you-speaking";
  if (input.phase === "transcribing" || input.phase === "review") {
    return "you-review";
  }
  if (input.step === "prep") return "prep";
  if (input.step === "cue") return "examiner";
  return input.speaking ? "examiner" : "you-ready";
}
