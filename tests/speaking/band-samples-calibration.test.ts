import { describe, expect, test } from "bun:test";

import { bandSamples } from "@/lib/band-samples";
import { countWords } from "@/lib/report-utils";
import { buildPracticeReport } from "@/lib/scoring";
import type { Question } from "@/lib/questions";
import type { AnswerRecord } from "@/lib/types";

function reportForSample(band: 6 | 7 | 8) {
  const sample = bandSamples().find((item) => item.band === band)!;
  const questions: Question[] = [];
  const answers: AnswerRecord[] = [];
  for (const part of sample.parts) {
    let index = 0;
    for (const turn of part.turns) {
      if (turn.speaker === "examiner") continue;
      const id = `sample-${part.part}-${index++}`;
      questions.push({
        id,
        part: part.part,
        topic: sample.topic,
        prompt: id,
        prepSeconds: part.part === 2 ? 60 : 0,
        answerSeconds: part.part === 1 ? 30 : part.part === 2 ? 120 : 45,
        hint: "",
      });
      const words = countWords(turn.text);
      // Typical exam pace: about 130 words per minute.
      const duration = Math.round((words / 130) * 60);
      answers.push({
        questionId: id,
        transcript: turn.text,
        durationSec: part.part === 2 ? Math.max(duration, 100) : duration,
        source: "voice",
        stt: "deepgram",
        confidence: 0.93,
      });
    }
  }
  return buildPracticeReport("full", answers, undefined, {
    testId: "default",
    testTitle: sample.topic,
    questions,
    lang: "en",
  });
}

describe("band sample calibration", () => {
  test("Band 6, 7 and 8 sample answers score within 0.5 of target", () => {
    const scores = ([6, 7, 8] as const).map((target) => {
      const report = reportForSample(target);
      expect(Math.abs(report.overall - target)).toBeLessThanOrEqual(0.5);
      return report.overall;
    });
    expect(scores[0]).toBeLessThan(scores[1]);
    expect(scores[1]).toBeLessThan(scores[2]);
  });

  test("sample reports use the shared CEFR mapping", () => {
    const band7 = reportForSample(7);
    expect(band7.overall).toBe(7);
    expect(band7.cefr).toBe("C1");
    expect(reportForSample(6).cefr).toBe("B2");
    expect(reportForSample(8).cefr).toBe("C1");
  });
});
