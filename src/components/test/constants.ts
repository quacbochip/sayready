import {
  ChartColumn,
  Lightbulb,
  ListChecks,
  NotebookPen,
} from "lucide-react";

/** Status lines rotated while the test is being scored. */
export const GRADING_STEPS = [
  "Reading your answers...",
  "Checking fluency and vocabulary...",
  "Looking at grammar and sentence range...",
  "Writing your next steps...",
];

/** Static waveform heights used by the recording and transcribing panels. */
export const RECORDING_BARS = [
  24, 46, 72, 94, 58, 36, 82, 100, 66, 40, 76, 52, 88, 32, 60, 98, 72, 46, 84,
  56, 30, 68, 90, 48,
];

export interface SetupPoint {
  icon: typeof ChartColumn;
  title: string;
  text: string;
}

/** Benefits listed in the setup sidebar. */
export const SETUP_POINTS: SetupPoint[] = [
  {
    icon: ChartColumn,
    title: "Estimated overall band",
    text: "A 0–9 band plus your CEFR level.",
  },
  {
    icon: ListChecks,
    title: "Four criterion scores",
    text: "Fluency, vocabulary, grammar and pronunciation.",
  },
  {
    icon: Lightbulb,
    title: "Three personal tips",
    text: "Each one comes with a short practice drill.",
  },
  {
    icon: NotebookPen,
    title: "Answer-by-answer notes",
    text: "See your transcript and what to improve next.",
  },
];
