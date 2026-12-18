import { QUESTIONS, type Part, type Question } from "@/lib/questions";

/** One practice test managed from the admin area. */
export interface PracticeTest {
  id: string;
  title: string;
  summary: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  questions: Question[];
}

/** Test shape sent to the public test page. */
export interface PublicTest {
  id: string;
  title: string;
  summary: string;
  updatedAt: string;
  questions: Question[];
}

export interface TestPayloadResult {
  ok: boolean;
  error?: string;
  test?: PracticeTest;
}

const MAX_QUESTIONS = 12;
const MAX_TITLE_CHARS = 120;
const MAX_SUMMARY_CHARS = 300;
const MAX_PROMPT_CHARS = 600;
const MAX_TOPIC_CHARS = 80;
const MAX_HINT_CHARS = 400;
const MAX_BULLET_CHARS = 200;
const MAX_BULLETS = 8;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function defaultAnswerSeconds(part: Part): number {
  if (part === 2) return 120;
  if (part === 3) return 45;
  return 30;
}

function clampSeconds(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function parsePart(value: unknown): Part | null {
  if (value === 1 || value === 2 || value === 3) return value;
  if (value === "1" || value === "2" || value === "3") {
    return Number(value) as Part;
  }
  return null;
}

/** Returns the short practice sample for a test: one question per part. */
export function quickQuestionsForTest(questions: Question[]): Question[] {
  return ([1, 2, 3] as const)
    .map((part) => questions.find((question) => question.part === part))
    .filter((question): question is Question => Boolean(question));
}

/** The built-in test seeded when no tests exist yet. */
export function createDefaultTest(
  now: string = new Date().toISOString(),
): PracticeTest {
  return {
    id: "default",
    title: "Everyday life, skills and learning",
    summary:
      "A seven-question mock test about your home, free time, a difficult skill and learning.",
    active: true,
    createdAt: now,
    updatedAt: now,
    questions: QUESTIONS.map((question) => ({
      ...question,
      ...(question.bullets ? { bullets: [...question.bullets] } : {}),
    })),
  };
}

/**
 * Validates a test payload from the admin form or the import file.
 * Keeps existing question ids when they belong to the test being edited.
 */
export function parseTestPayload(
  raw: unknown,
  options: {
    existing?: PracticeTest;
    testId?: string;
    now?: string;
  } = {},
): TestPayloadResult {
  if (!isRecord(raw)) return { ok: false, error: "Send a valid test." };

  const title = cleanText(raw.title, MAX_TITLE_CHARS);
  if (!title) return { ok: false, error: "Add a test title." };
  const summary = cleanText(raw.summary ?? raw.description, MAX_SUMMARY_CHARS);

  if (!Array.isArray(raw.questions) || raw.questions.length === 0) {
    return { ok: false, error: "Add at least one question to the test." };
  }
  if (raw.questions.length > MAX_QUESTIONS) {
    return {
      ok: false,
      error: `A test can have up to ${MAX_QUESTIONS} questions.`,
    };
  }

  const existingIds = new Set(
    options.existing?.questions.map((question) => question.id) ?? [],
  );
  const usedIds = new Set<string>();
  const questions: Question[] = [];

  for (let index = 0; index < raw.questions.length; index += 1) {
    const item = raw.questions[index];
    const label = `Question ${index + 1}`;
    if (!isRecord(item)) {
      return { ok: false, error: `${label} is not valid.` };
    }
    const part = parsePart(item.part);
    if (!part) {
      return { ok: false, error: `${label}: choose Part 1, 2 or 3.` };
    }
    const prompt = cleanText(item.prompt, MAX_PROMPT_CHARS);
    if (!prompt) {
      return { ok: false, error: `${label}: write the question text.` };
    }
    const topic = cleanText(item.topic, MAX_TOPIC_CHARS) || "Speaking practice";
    const hint = cleanText(item.hint, MAX_HINT_CHARS);

    let bullets: string[] | undefined;
    if (part === 2) {
      const rawBullets = Array.isArray(item.bullets) ? item.bullets : [];
      const parsedBullets = rawBullets
        .map((bullet) => cleanText(bullet, MAX_BULLET_CHARS))
        .filter(Boolean)
        .slice(0, MAX_BULLETS);
      bullets = parsedBullets;
    }

    const legacyId = typeof item.id === "string" ? item.id : "";
    const keepId = legacyId && existingIds.has(legacyId) && !usedIds.has(legacyId);
    const id = keepId ? legacyId : crypto.randomUUID();
    usedIds.add(id);

    questions.push({
      id,
      part,
      topic,
      prompt,
      ...(bullets && bullets.length > 0 ? { bullets } : {}),
      prepSeconds:
        part === 2 ? clampSeconds(item.prepSeconds, 60, 0, 180) : 0,
      answerSeconds: clampSeconds(
        item.answerSeconds,
        defaultAnswerSeconds(part),
        10,
        180,
      ),
      hint,
    });
  }

  const parts = new Set(questions.map((question) => question.part));
  if (!parts.has(1) || !parts.has(2) || !parts.has(3)) {
    return {
      ok: false,
      error: "Add at least one question for Part 1, Part 2 and Part 3.",
    };
  }

  questions.sort((a, b) => a.part - b.part);

  const now = options.now ?? new Date().toISOString();
  const active =
    typeof raw.active === "boolean"
      ? raw.active
      : (options.existing?.active ?? true);

  return {
    ok: true,
    test: {
      id: options.testId ?? options.existing?.id ?? crypto.randomUUID(),
      title,
      summary,
      active,
      createdAt: options.existing?.createdAt ?? now,
      updatedAt: now,
      questions,
    },
  };
}
