import type { Question } from "@/lib/questions";
import type { AnswerRecord } from "@/lib/types";

/** One answer row shown in the answer-by-answer section. */
export interface ReportAnswerEntry {
  question?: Question;
  answer: AnswerRecord;
}
