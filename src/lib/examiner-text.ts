import type { Question } from "@/lib/questions";

/** Text the examiner reads aloud for a question or cue card. */
export function examinerText(question: Question): string {
  if (question.part === 2) {
    const bullets = question.bullets ?? [];
    if (bullets.length > 0) {
      return `${question.prompt} You should say: ${bullets.join("; ")}.`;
    }
  }
  return question.prompt;
}
