/** Finds the end of a spoken answer from microphone volume levels. */

export interface SilenceDetectorOptions {
  /** Volume (RMS, 0 to 1) above which a frame counts as speech. */
  speechThreshold?: number;
  /** How long the voice must stay loud before it counts as speech. */
  speechStartMs?: number;
  /** Quiet time after speech that ends the answer. */
  silenceStopMs?: number;
  /** Stop time when no speech starts at all. */
  noSpeechMs?: number;
}

export type SilenceDecision = "continue" | "stop";

export interface SilenceDetector {
  /** True once a real stretch of speech has been heard. */
  readonly speechDetected: boolean;
  /** Adds one loudness sample taken at elapsedMs after recording start. */
  push(rms: number, elapsedMs: number): SilenceDecision;
}

const DEFAULTS: Required<SilenceDetectorOptions> = {
  speechThreshold: 0.02,
  speechStartMs: 150,
  silenceStopMs: 2200,
  noSpeechMs: 7000,
};

/**
 * Builds a small state machine that decides when recording should stop.
 * It stops after a long enough quiet gap once the candidate has spoken, or
 * when nothing is said at all. A short click does not count as speech.
 */
export function createSilenceDetector(
  options: SilenceDetectorOptions = {},
): SilenceDetector {
  const config = { ...DEFAULTS, ...options };
  let loudSince: number | null = null;
  let lastSpeechAt = 0;
  let speechDetected = false;

  return {
    get speechDetected() {
      return speechDetected;
    },
    push(rms: number, elapsedMs: number): SilenceDecision {
      const loud = rms >= config.speechThreshold;
      if (!speechDetected) {
        if (loud) {
          if (loudSince === null) loudSince = elapsedMs;
          if (elapsedMs - loudSince >= config.speechStartMs) {
            speechDetected = true;
            lastSpeechAt = elapsedMs;
          }
        } else {
          loudSince = null;
        }
        if (!speechDetected && elapsedMs >= config.noSpeechMs) return "stop";
        return "continue";
      }
      if (loud) lastSpeechAt = elapsedMs;
      if (elapsedMs - lastSpeechAt >= config.silenceStopMs) return "stop";
      return "continue";
    },
  };
}

/** Root-mean-square loudness of one frame of samples in the range -1 to 1. */
export function rmsFromSamples(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  let sum = 0;
  for (let index = 0; index < samples.length; index += 1) {
    const value = samples[index] ?? 0;
    sum += value * value;
  }
  return Math.sqrt(sum / samples.length);
}
