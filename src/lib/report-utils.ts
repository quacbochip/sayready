import type { CriterionKey } from "./types";

export const CRITERIA: {
  key: CriterionKey;
  label: string;
  shortLabel: string;
  blurb: string;
}[] = [
  {
    key: "fluency",
    label: "Fluency & coherence",
    shortLabel: "Fluency",
    blurb: "How smoothly and logically you speak.",
  },
  {
    key: "vocabulary",
    label: "Lexical resource",
    shortLabel: "Vocabulary",
    blurb: "How varied and precise your words are.",
  },
  {
    key: "grammar",
    label: "Grammatical range & accuracy",
    shortLabel: "Grammar",
    blurb: "How well you use different sentence forms.",
  },
  {
    key: "pronunciation",
    label: "Pronunciation",
    shortLabel: "Pronunciation",
    blurb: "How clear and easy to follow your speech is.",
  },
];

export const CRITERION_KEYS: CriterionKey[] = CRITERIA.map(
  (criterion) => criterion.key,
);

export function clampBand(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(9, Math.max(0, value));
}

export function roundHalf(value: number): number {
  return Math.round(clampBand(value) * 2) / 2;
}

export function averageBand(bands: (number | null)[]): number {
  const valid = bands.filter((band): band is number => band !== null);
  if (valid.length === 0) return 0;
  return roundHalf(valid.reduce((sum, band) => sum + band, 0) / valid.length);
}

export function cefrForBand(band: number): string {
  if (band >= 8.5) return "C2";
  if (band >= 7) return "C1";
  if (band >= 5.5) return "B2";
  if (band >= 4) return "B1";
  if (band >= 2.5) return "A2";
  return "A1";
}

export function bandDescriptor(band: number): string {
  if (band >= 8.5) return "Expert user";
  if (band >= 7.5) return "Very good user";
  if (band >= 6.5) return "Good user";
  if (band >= 5.5) return "Competent user";
  if (band >= 4.5) return "Modest user";
  if (band >= 3.5) return "Limited user";
  if (band >= 2.5) return "Extremely limited user";
  if (band >= 1.5) return "Intermittent user";
  if (band >= 0.5) return "Non-user";
  return "Did not attempt";
}

export function formatBand(band: number | null): string {
  if (band === null) return "—";
  return band.toFixed(1);
}

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${minutes}:${secs.toString().padStart(2, "0")}`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function countWords(text: string): number {
  return (text.trim().match(/[A-Za-z0-9]+(?:['’][A-Za-z]+)?/g) ?? []).length;
}
