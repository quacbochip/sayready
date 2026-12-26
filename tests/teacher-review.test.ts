import { describe, expect, test } from "bun:test";

import {
  TEACHER_AUDIO_MAX_BYTES,
  TEACHER_AUDIO_MAX_FILES,
  isBandValue,
  isTeacherAudioKeyForClient,
  isTeacherAudioObjectKey,
  teacherAudioMime,
  teacherAudioObjectKey,
  validateTeacherAudioList,
  validateTeacherScore,
} from "@/lib/teacher/validation";

const CLIENT_ID = "123e4567-e89b-42d3-a456-426614174000";
const OTHER_CLIENT = "223e4567-e89b-42d3-a456-426614174000";
const RECORDING_ID = "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d";

function goodAudio() {
  return [
    {
      questionId: "p1-01",
      key: teacherAudioObjectKey(CLIENT_ID, RECORDING_ID, "audio/webm"),
      mime: "audio/webm",
      sizeBytes: 120_000,
      durationSec: 28.4,
    },
  ];
}

describe("teacher audio validation", () => {
  test("audio mime accepts recorder values and rejects other types", () => {
    expect(teacherAudioMime("audio/webm;codecs=opus")).toBe("audio/webm");
    expect(teacherAudioMime("audio/mp4")).toBe("audio/mp4");
    expect(teacherAudioMime("audio/ogg; codecs=opus")).toBe("audio/ogg");
    expect(teacherAudioMime("audio/mpeg")).toBeNull();
    expect(teacherAudioMime("text/plain")).toBeNull();
  });

  test("object keys are tied to one browser id", () => {
    const key = teacherAudioObjectKey(CLIENT_ID, RECORDING_ID, "audio/webm");
    expect(key).toBe(`teacher/${CLIENT_ID}/${RECORDING_ID}.webm`);
    expect(isTeacherAudioObjectKey(key)).toBe(true);
    expect(isTeacherAudioKeyForClient(key, CLIENT_ID)).toBe(true);
    expect(isTeacherAudioKeyForClient(key, OTHER_CLIENT)).toBe(false);
    expect(isTeacherAudioKeyForClient("teacher/../secret.webm", CLIENT_ID)).toBe(false);
  });

  test("valid recordings pass and wrong shapes fail", () => {
    expect(validateTeacherAudioList(goodAudio(), CLIENT_ID)).toHaveLength(1);
    expect(validateTeacherAudioList([], CLIENT_ID)).toBeNull();
    expect(validateTeacherAudioList(goodAudio(), OTHER_CLIENT)).toBeNull();
    expect(
      validateTeacherAudioList(
        [{ ...goodAudio()[0], mime: "audio/mpeg" }],
        CLIENT_ID,
      ),
    ).toBeNull();
    expect(
      validateTeacherAudioList(
        [{ ...goodAudio()[0], sizeBytes: TEACHER_AUDIO_MAX_BYTES + 1 }],
        CLIENT_ID,
      ),
    ).toBeNull();
    expect(
      validateTeacherAudioList(
        [
          ...goodAudio(),
          {
            ...goodAudio()[0],
            questionId: "p1-02",
            key: teacherAudioObjectKey(CLIENT_ID, RECORDING_ID, "audio/webm"),
          },
        ],
        CLIENT_ID,
      ),
    ).toBeNull();
    const tooMany = Array.from({ length: TEACHER_AUDIO_MAX_FILES + 1 }, (_, index) => ({
      ...goodAudio()[0],
      questionId: `p1-${index}`,
      key: teacherAudioObjectKey(CLIENT_ID, RECORDING_ID, "audio/webm").replace(
        ".webm",
        `-${index}.webm`,
      ),
    }));
    expect(validateTeacherAudioList(tooMany, CLIENT_ID)).toBeNull();
  });
});

describe("teacher score validation", () => {
  const score = {
    overall: 6.5,
    criteria: { fluency: 6, vocabulary: 6.5, grammar: 6, pronunciation: 6.5 },
    feedback: "Clear structure and good examples. Work on past tense endings.",
    teacherName: "Ms Lan",
  };

  test("band values are 0 to 9 in 0.5 steps", () => {
    expect(isBandValue(0)).toBe(true);
    expect(isBandValue(6.5)).toBe(true);
    expect(isBandValue(9)).toBe(true);
    expect(isBandValue(6.3)).toBe(false);
    expect(isBandValue(-0.5)).toBe(false);
    expect(isBandValue(9.5)).toBe(false);
    expect(isBandValue(Number.NaN)).toBe(false);
  });

  test("a complete score passes", () => {
    const result = validateTeacherScore(score);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.score.overall).toBe(6.5);
      expect(result.score.criteria.pronunciation).toBe(6.5);
      expect(result.score.teacherName).toBe("Ms Lan");
    }
  });

  test("bad bands and short feedback fail", () => {
    expect(validateTeacherScore({ ...score, overall: 6.3 }).ok).toBe(false);
    expect(
      validateTeacherScore({
        ...score,
        criteria: { ...score.criteria, grammar: null },
      }).ok,
    ).toBe(false);
    expect(validateTeacherScore({ ...score, feedback: "Good" }).ok).toBe(false);
    expect(validateTeacherScore({ ...score, teacherName: "x".repeat(81) }).ok).toBe(
      false,
    );
  });
});
