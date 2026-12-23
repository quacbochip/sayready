import { existsSync } from "node:fs";
import { join } from "node:path";

import type { SpeakingCase } from "./case-schema";

export const AUDIO_EXTENSIONS = ["webm", "mp3", "m4a", "wav", "ogg", "mp4"] as const;

export type AudioStatus = "present" | "missing";

export interface AudioCheckRow {
  caseId: string;
  questionId: string;
  status: AudioStatus;
  /** File name relative to the audio folder, or null when missing. */
  file: string | null;
}

/**
 * Finds the private audio file for one spoken answer.
 * Accepted names, in order: <caseId>/<questionId>.<ext>, then <caseId>/case.<ext>
 * (one full-case recording that covers every spoken answer).
 */
export function findAudioFile(audioDir: string, caseId: string, questionId: string): string | null {
  for (const name of [questionId, "case"]) {
    for (const ext of AUDIO_EXTENSIONS) {
      const relative = `${caseId}/${name}.${ext}`;
      if (existsSync(join(audioDir, relative))) return relative;
    }
  }
  return null;
}

/** One row per spoken (voice) answer of the given cases. Typed answers are skipped. */
export function checkAudio(audioDir: string, cases: SpeakingCase[]): AudioCheckRow[] {
  const rows: AudioCheckRow[] = [];
  for (const item of cases) {
    for (const answer of item.answers) {
      if (answer.source !== "voice") continue;
      const file = findAudioFile(audioDir, item.id, answer.questionId);
      rows.push({
        caseId: item.id,
        questionId: answer.questionId,
        status: file ? "present" : "missing",
        file,
      });
    }
  }
  return rows;
}
