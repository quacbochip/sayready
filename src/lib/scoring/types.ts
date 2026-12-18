export type Tier = "low" | "mid" | "high";
export type TierOrNone = Tier | "none";
export type BandPoint = [number, number];

export interface AdvancedPhrase {
  phrase: string;
  display: string;
}

export interface GrammarCheck {
  re: RegExp;
  fix: string;
}

export interface GrammarError {
  said: string;
  fix: string;
}

export interface CopyBlock {
  summary: string;
  tip: string;
  title: string;
  detail: string;
  drill: string;
}

export interface AnswerMetrics {
  words: number;
  fillerCount: number;
  fillerPenalty: number;
  markerCount: number;
  complexCount: number;
  sentenceCount: number;
  contentTokens: string[];
  advancedCount: number;
  advancedHits: string[];
  vagueCount: number;
  errors: GrammarError[];
  paceBand: number | null;
  lengthBand: number;
  answerBand: number;
}
