import {
  ChartColumn,
  Lightbulb,
  ListChecks,
  NotebookPen,
} from "lucide-react";

/** Number of scoring steps shown while the test is being scored. */
export const GRADING_STEP_COUNT = 5;

/** Static waveform heights used by the recording and transcribing panels. */
export const RECORDING_BARS = [
  24, 46, 72, 94, 58, 36, 82, 100, 66, 40, 76, 52, 88, 32, 60, 98, 72, 46, 84,
  56, 30, 68, 90, 48,
];

export interface SetupPoint {
  icon: typeof ChartColumn;
  titleKey: string;
  textKey: string;
}

/** Benefits listed in the setup sidebar. */
export const SETUP_POINTS: SetupPoint[] = [
  {
    icon: ChartColumn,
    titleKey: "setup.point1.title",
    textKey: "setup.point1.text",
  },
  {
    icon: ListChecks,
    titleKey: "setup.point2.title",
    textKey: "setup.point2.text",
  },
  {
    icon: Lightbulb,
    titleKey: "setup.point3.title",
    textKey: "setup.point3.text",
  },
  {
    icon: NotebookPen,
    titleKey: "setup.point4.title",
    textKey: "setup.point4.text",
  },
];
