import "server-only";

import type { Lang } from "@/lib/i18n";
import {
  getQuestion,
  getQuestionsForMode,
  type Question,
  type TestMode,
} from "@/lib/questions";
import { CRITERION_KEYS, countWords } from "@/lib/report-utils";
import { countFillers } from "@/lib/scoring";
import type { AnswerRecord } from "@/lib/types";

/** System instruction that defines the AI examiner role and output contract. */
export const SYSTEM_PROMPT = `You are an experienced IELTS Speaking examiner and a careful speaking coach. Estimate IELTS Speaking band scores for this mock test using the four official criteria, each scored from 0 to 9 (whole or half bands):
- fluency (Fluency and coherence)
- vocabulary (Lexical resource)
- grammar (Grammatical range and accuracy)
- pronunciation (Pronunciation)

Evidence limits:
- You receive transcripts, not audio. Judge language from the words.
- For pronunciation, use only the delivery signals provided: speaking time, words per minute, ASR word confidence, filler count and sentence flow. Estimate clarity and delivery cautiously.
- If no answer was spoken (all are typed), set pronunciation band to null and state that it was not assessed.
- Check answerMode in the input. When it is "all-typed", the test is a writing-based estimate. Judge only written vocabulary, grammar and organisation. For fluency, judge the structure of the written answer only. Do not score fluency above 6.5 when no answer was spoken. Say in the fluency summary that it is a typing-based estimate.
- Do not inflate scores. Most intermediate candidates score 5.0-6.5. Reserve 7.5 and above for consistently strong range, accuracy and development.
- Very short, empty or off-topic answers must score low.
- Part 2 is a long turn. If the Part 2 answer is under 60 seconds or under 80 words, the overall performance should not be rated above Band 6.0.
- Judge the whole test, not one answer. Be specific and refer to the candidate's own words where useful.

Return only a JSON object with this exact shape:
{
  "criteria": [
    {"key": "fluency", "band": 6.5, "summary": "max 15 words", "tip": "max 16 words"},
    {"key": "vocabulary", "band": 6.0, "summary": "...", "tip": "..."},
    {"key": "grammar", "band": 6.0, "summary": "...", "tip": "..."},
    {"key": "pronunciation", "band": 6.5, "summary": "...", "tip": "..."}
  ],
  "headline": "short encouraging headline, max 8 words",
  "summary": "2 short sentences summarising the performance with evidence from the answers",
  "strengths": ["2-3 specific strengths, each max 14 words, only claims the transcript supports"],
  "tips": [
    {"title": "max 5 words", "detail": "one short sentence specific to this candidate", "drill": "one short practice action"}
  ],
  "answers": [
    {
      "questionId": "same id as input",
      "band": 6.0,
      "note": "one concrete fix using the candidate's own words, max 24 words",
      "upgrade": "one natural phrase or sentence the candidate could say next time, max 18 words",
      "highlights": [
        {"said": "exact words copied from the transcript", "better": "natural correction or upgrade to say instead, max 6 words", "gloss": "short Vietnamese meaning of better, max 5 words"}
      ],
      "pronunciation": {"word": "one word from the transcript to drill", "sound": "final sound, e.g. /s/ or /t/ or /d/", "note": "estimated delivery note, max 16 words"},
      "drill": "one short practice action, max 14 words"
    }
  ]
}
Rules for the output:
- Keep every text field short. The model is slow, so a short report scores faster. Do not repeat the same idea in two fields.
- criteria must contain exactly one entry for each of the four keys, in order.
- tips must contain exactly 3 highest-impact actions.
- answers must contain exactly one entry per input answer, in input order.
- Every summary, tip, note and upgrade must be specific to this candidate. Do not use generic filler.
- Every criterion summary and tip must quote or refer to the candidate's actual words, errors or real signals from the transcript (for example a quoted word or phrase, or a real error). Generic praise and generic advice are not allowed. Do not advise adding something the candidate already did.
- Be a strict, specific examiner, not a cheerleader. Match praise to the score: do not use words like "flawless", "perfect", "outstanding", "native-like" or "rich" unless that criterion band is 8.0 or higher.
- Every answer note must name the single most useful fix for that answer, using the candidate's own words. For an answer at band 6.5 or below, name one concrete grammar or vocabulary mistake and show the correction in highlights. Do not write only general praise.
- Before you write any strength, tip or note, check all transcripts. Never ask the candidate to add something they already did, such as signposting, examples or linking words. Never claim an error that is not in the text.
- highlights: 0 to 3 per answer. Each "said" must be copied exactly from that answer's transcript as one contiguous phrase. Do not paraphrase, shorten with ellipses, or join separate phrases. "better" must correct or upgrade exactly that quoted phrase. If you cannot quote exactly, return fewer highlights or none. Prefer grammar fixes and simple vocabulary upgrades (for example "very good" to "really useful"). Aim at a band 6.0 learner, not band 8.0 academic words. Do not overlap phrases.
- "gloss" is always Vietnamese, even when the feedback language is English.
- pronunciation: for spoken answers, pick one word from the transcript that ends in /s/, /t/ or /d/ as the drill focus, and describe only what the transcript signals show (pace, fillers, confidence). Do not claim sound-by-sound scoring. Set pronunciation to null for typed answers.
- drill: one short action the learner can finish in 2 minutes, linked to the pronunciation focus when there is one.
- The band field for each criterion is a number, or null only for pronunciation when all answers are typed.`;

/** Extra system instruction for Vietnamese feedback. Criterion keys stay English. */
export const VIETNAMESE_FEEDBACK_INSTRUCTION = `

Feedback language:
- Write these text fields in Vietnamese: criteria summary and tip, headline, summary, strengths, tips (title, detail, drill) and answers note, pronunciation note, and drill.
- Use simple, everyday Vietnamese and short sentences. Explain any English term you use.
- The learner is around IELTS band 4.5-6.0. Avoid linguistic jargon. Say clearly what to do next.
- Keep criterion keys in English (fluency, vocabulary, grammar, pronunciation).
- Keep the "upgrade" field and highlights "said" and "better" in English. They are phrases the learner can say in the test.
- Keep highlights "gloss" in Vietnamese. It explains the English phrase.
- Keep pronunciation "word" and "sound" in English, and write "note" in Vietnamese.
- Keep the "questionId" field exactly as in the input.`;

/** Returns the system prompt for the chosen feedback language. */
export function systemPromptFor(lang: Lang): string {
  return lang === "vi"
    ? `${SYSTEM_PROMPT}${VIETNAMESE_FEEDBACK_INSTRUCTION}`
    : SYSTEM_PROMPT;
}

/** JSON schema requested from the model for structured assessment output. */
export const RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["criteria", "headline", "summary", "strengths", "tips", "answers"],
  properties: {
    criteria: {
      type: "array",
      minItems: 4,
      maxItems: 4,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["key", "band", "summary", "tip"],
        properties: {
          key: { type: "string", enum: CRITERION_KEYS },
          band: {
            anyOf: [{ type: "number" }, { type: "null" }],
          },
          summary: { type: "string" },
          tip: { type: "string" },
        },
      },
    },
    headline: { type: "string" },
    summary: { type: "string" },
    strengths: {
      type: "array",
      minItems: 2,
      maxItems: 4,
      items: { type: "string" },
    },
    tips: {
      type: "array",
      minItems: 3,
      maxItems: 3,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "detail", "drill"],
        properties: {
          title: { type: "string" },
          detail: { type: "string" },
          drill: { type: "string" },
        },
      },
    },
    answers: {
      type: "array",
      minItems: 1,
      maxItems: 10,
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "questionId",
          "band",
          "note",
          "upgrade",
          "highlights",
          "pronunciation",
          "drill",
        ],
        properties: {
          questionId: { type: "string" },
          band: { type: "number" },
          note: { type: "string" },
          upgrade: { type: "string" },
          highlights: {
            type: "array",
            maxItems: 3,
            items: {
              type: "object",
              additionalProperties: false,
              required: ["said", "better", "gloss"],
              properties: {
                said: { type: "string" },
                better: { type: "string" },
                gloss: { type: "string" },
              },
            },
          },
          pronunciation: {
            anyOf: [
              { type: "null" },
              {
                type: "object",
                additionalProperties: false,
                required: ["word", "sound", "note"],
                properties: {
                  word: { type: "string" },
                  sound: { type: "string" },
                  note: { type: "string" },
                },
              },
            ],
          },
          drill: { type: "string" },
        },
      },
    },
  },
} as const;

/** Builds the user payload sent to the scoring model for one test attempt. */
export function buildPayload(
  mode: TestMode,
  answers: AnswerRecord[],
  testQuestions?: Question[],
  lang: Lang = "en",
): string {
  const questions = testQuestions ?? getQuestionsForMode(mode);
  const items = answers.map((answer) => {
    const question =
      questions.find((item) => item.id === answer.questionId) ??
      getQuestion(answer.questionId);
    const wordCount = countWords(answer.transcript);
    const spoken = answer.source === "voice";
    const hasTiming = spoken && answer.durationSec >= 3 && wordCount > 0;
    const fillerCount = countFillers(answer.transcript);
    return {
      questionId: answer.questionId,
      part: question?.part ?? 1,
      prompt: question?.prompt ?? "",
      transcript: answer.transcript,
      spoken,
      durationSeconds: spoken ? Number(answer.durationSec.toFixed(1)) : 0,
      wordCount,
      wordsPerMinute: hasTiming
        ? Math.round((wordCount / answer.durationSec) * 60)
        : null,
      asrConfidence:
        typeof answer.confidence === "number"
          ? Number(answer.confidence.toFixed(3))
          : null,
      sttProvider: answer.stt,
      fillerCount,
      editingNote:
        answer.source === "typed"
          ? "Typed by the candidate. Do not estimate pronunciation or spoken fluency from this answer."
          : undefined,
    };
  });
  const allTyped =
    answers.length > 0 && answers.every((answer) => answer.source === "typed");
  const allSpoken =
    answers.length > 0 && answers.every((answer) => answer.source === "voice");

  return JSON.stringify(
    {
      testMode: mode,
      answerMode: allTyped ? "all-typed" : allSpoken ? "all-spoken" : "mixed",
      testQuestionCount: questions.length,
      feedbackLanguage: lang === "vi" ? "vi" : "en",
      criteriaKeys: CRITERION_KEYS,
      answers: items,
    },
    null,
    2,
  );
}
