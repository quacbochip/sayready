export type TestMode = "full" | "quick";

export type Part = 1 | 2 | 3;

export type Difficulty = "easy" | "medium" | "hard";

export const DIFFICULTIES: readonly Difficulty[] = [
  "easy",
  "medium",
  "hard",
];

export interface Question {
  id: string;
  part: Part;
  topic: string;
  level?: Difficulty;
  prompt: string;
  bullets?: string[];
  prepSeconds: number;
  answerSeconds: number;
  hint: string;
}

export const QUESTIONS: Question[] = [
  {
    id: "p1-home",
    part: 1,
    topic: "Where you live",
    level: "easy",
    prompt: "Do you live in a house or an apartment?",
    prepSeconds: 0,
    answerSeconds: 30,
    hint: "Answer in 2–3 sentences. Add one reason.",
  },
  {
    id: "p1-neighbourhood",
    part: 1,
    topic: "Your neighbourhood",
    level: "easy",
    prompt: "What do you like most about your neighbourhood?",
    prepSeconds: 0,
    answerSeconds: 30,
    hint: "Name one thing you like, then say why.",
  },
  {
    id: "p1-relax",
    part: 1,
    topic: "Free time",
    level: "easy",
    prompt: "What do you usually do to relax at the weekend?",
    prepSeconds: 0,
    answerSeconds: 30,
    hint: "Give one or two activities and a short reason.",
  },
  {
    id: "p2-skill",
    part: 2,
    topic: "A difficult skill",
    level: "medium",
    prompt: "Describe a skill you learned that you found difficult at first.",
    bullets: [
      "what the skill was",
      "why you decided to learn it",
      "how you learned it",
      "and explain how you felt when you finally improved",
    ],
    prepSeconds: 60,
    answerSeconds: 120,
    hint: "Use all four prompts. Aim to speak for 90–120 seconds.",
  },
  {
    id: "p3-giveup",
    part: 3,
    topic: "Learning and effort",
    level: "medium",
    prompt:
      "Why do you think some people give up when a new skill feels difficult at first?",
    prepSeconds: 0,
    answerSeconds: 45,
    hint: "Give an opinion, explain it, then add an example.",
  },
  {
    id: "p3-internet",
    part: 3,
    topic: "Technology and learning",
    level: "medium",
    prompt:
      "How has the internet changed the way people learn practical skills?",
    prepSeconds: 0,
    answerSeconds: 45,
    hint: "Compare the past and now. Use a clear example.",
  },
  {
    id: "p3-school",
    part: 3,
    topic: "Education",
    level: "hard",
    prompt:
      "Do you think schools should teach more practical skills instead of academic subjects?",
    prepSeconds: 0,
    answerSeconds: 45,
    hint: "State your view, give a reason, and consider the other side.",
  },
];

const FULL_IDS = QUESTIONS.map((question) => question.id);
const QUICK_IDS = ["p1-relax", "p2-skill", "p3-internet"];

export function getQuestionsForMode(mode: TestMode): Question[] {
  const ids = mode === "quick" ? QUICK_IDS : FULL_IDS;
  return ids
    .map((id) => QUESTIONS.find((question) => question.id === id))
    .filter((question): question is Question => Boolean(question));
}

export function getQuestion(id: string): Question | undefined {
  return QUESTIONS.find((question) => question.id === id);
}

export const PART_META: Record<
  Part,
  { label: string; title: string; blurb: string; range: string }
> = {
  1: {
    label: "Part 1",
    title: "Introduction & interview",
    blurb: "Everyday questions about your life, habits and opinions.",
    range: "4–5 min in the real test · 30 sec per answer here",
  },
  2: {
    label: "Part 2",
    title: "Long turn",
    blurb: "Speak on your own from a cue card after one minute to prepare.",
    range: "1 min to prepare · up to 2 min to speak",
  },
  3: {
    label: "Part 3",
    title: "Two-way discussion",
    blurb: "Deeper questions that ask you to explain, compare and give your view.",
    range: "4–5 min in the real test · 45 sec per answer here",
  },
};

export const TEST_MODES: Record<
  TestMode,
  {
    name: string;
    shortName: string;
    summary: string;
    minutes: string;
    questionCount: number;
  }
> = {
  full: {
    name: "Full mock test",
    shortName: "Full mock",
    summary:
      "All three parts, seven questions and a full report. Shorter than the real test, which has 12–14 questions.",
    minutes: "About 8 min",
    questionCount: FULL_IDS.length,
  },
  quick: {
    name: "Quick practice",
    shortName: "Quick practice",
    summary: "One question from each part. A fast check before you have more time.",
    minutes: "About 4 min",
    questionCount: QUICK_IDS.length,
  },
};
