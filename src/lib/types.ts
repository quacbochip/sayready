import type { Question, TestMode } from "./questions";

export type CriterionKey = "fluency" | "vocabulary" | "grammar" | "pronunciation";

export type AnswerSource = "voice" | "typed";

export type SttProvider = "deepgram" | "browser" | "typed" | "manual";

export interface AnswerRecord {
  questionId: string;
  transcript: string;
  durationSec: number;
  source: AnswerSource;
  stt: SttProvider;
  confidence?: number | null;
}

export interface CriterionResult {
  key: CriterionKey;
  label: string;
  band: number | null;
  summary: string;
  tip: string;
}

export interface Tip {
  title: string;
  detail: string;
  drill: string;
}

export interface InlineHighlight {
  said: string;
  better: string;
  gloss?: string;
  kind: "vocab" | "grammar";
}

export interface PronunciationNote {
  word: string;
  sound: string;
  note: string;
  estimated: true;
}

export interface AnswerFeedback {
  questionId: string;
  band: number;
  note: string;
  upgrade?: string;
  highlights?: InlineHighlight[];
  pronunciation?: PronunciationNote;
  drill?: string;
}

export interface ReportStats {
  totalWords: number;
  speakingTimeSec: number;
  wpm: number | null;
}

export interface Report {
  id: string;
  createdAt: string;
  mode: TestMode;
  source: "ai" | "practice";
  overall: number;
  cefr: string;
  levelLabel: string;
  headline: string;
  summary: string;
  criteria: CriterionResult[];
  strengths: string[];
  tips: Tip[];
  answers: AnswerFeedback[];
  stats: ReportStats;
  testId?: string;
  testTitle?: string;
  questions?: Question[];
  notice?: string;
}

export interface StoredReport {
  report: Report;
  answers: AnswerRecord[];
}
