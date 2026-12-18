import {
  AudioLines,
  BookOpen,
  Clock,
  Lightbulb,
  ListChecks,
  MessagesSquare,
  Mic,
  NotebookPen,
  Target,
  type LucideIcon,
} from "lucide-react";

export interface SampleSkill {
  label: string;
  score: string;
  width: string;
}

export interface Stat {
  value: string;
  label: string;
}

export interface Step {
  number: string;
  icon: LucideIcon;
  title: string;
  body: string;
  tile: string;
}

export interface ScoreCard {
  icon: LucideIcon;
  title: string;
  body: string;
  tile: string;
}

export interface FormatChip {
  icon: LucideIcon;
  label: string;
}

export const SAMPLE_SKILLS: readonly SampleSkill[] = [
  { label: "Fluency & coherence", score: "7.0", width: "78%" },
  { label: "Lexical resource", score: "6.5", width: "72%" },
  { label: "Grammatical range & accuracy", score: "7.0", width: "78%" },
  { label: "Pronunciation", score: "7.5", width: "83%" },
];

export const STATS: readonly Stat[] = [
  { value: "3", label: "parts, one realistic test flow" },
  { value: "7", label: "questions in the full mock" },
  { value: "4", label: "IELTS-style criteria scored" },
  { value: "~8", label: "minutes for the full mock" },
];

export const STEPS: readonly Step[] = [
  {
    number: "01",
    icon: Mic,
    title: "Answer like it's test day",
    body: "Work through Part 1, the Part 2 cue card and the Part 3 discussion. Each question has a timer, so you practise thinking on your feet.",
    tile: "bg-accent-soft text-accent",
  },
  {
    number: "02",
    icon: Target,
    title: "Get your estimated band",
    body: "We review your answers on Fluency, Vocabulary, Grammar and Pronunciation. You get an overall band plus a score for each criterion.",
    tile: "bg-sage text-ink",
  },
  {
    number: "03",
    icon: Lightbulb,
    title: "Leave with a plan",
    body: "See what worked, what held you back and three concrete drills. Every answer gets its own note, so you know exactly what to practise next.",
    tile: "bg-lime text-ink",
  },
];

export const SCORE_CARDS: readonly ScoreCard[] = [
  {
    icon: MessagesSquare,
    title: "Fluency & coherence",
    body: "Do your ideas flow? We look at answer length, pace, pauses, fillers and how you link ideas.",
    tile: "bg-accent-soft text-accent",
  },
  {
    icon: BookOpen,
    title: "Lexical resource",
    body: "Can you find the right word? We look at variety, topic vocabulary and precision.",
    tile: "bg-sage text-ink",
  },
  {
    icon: ListChecks,
    title: "Grammatical range & accuracy",
    body: "Do you use more than short sentences? We look at complex forms and repeated errors.",
    tile: "bg-lime text-ink",
  },
  {
    icon: AudioLines,
    title: "Pronunciation",
    body: "Are you easy to understand? We estimate this from pace, pausing and clarity signals.",
    tile: "bg-ink text-lime",
  },
];

export const WAVE_BARS: readonly number[] = [
  30, 55, 78, 45, 92, 60, 36, 70, 100, 52, 82, 42, 64, 88, 48, 34, 72, 58, 90,
  40,
];

export const FORMAT_CHIPS: readonly FormatChip[] = [
  { icon: Clock, label: "About 8 minutes" },
  { icon: Mic, label: "A working microphone" },
  { icon: NotebookPen, label: "Paper for Part 2 notes" },
];

export const PART_TIMINGS: Record<1 | 2 | 3, string> = {
  1: "3 × 30 sec",
  2: "1 min prep + 2 min speak",
  3: "3 × 45 sec",
};
