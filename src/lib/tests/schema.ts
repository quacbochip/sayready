import {
  DIFFICULTIES,
  QUESTIONS,
  type Difficulty,
  type Part,
  type Question,
} from "@/lib/questions";

export type TestSubject =
  | "daily"
  | "work"
  | "travel"
  | "city"
  | "hobbies"
  | "technology"
  | "culture"
  | "other";

/** Subject groups in the order shown on the test page. */
export const TEST_SUBJECTS: readonly TestSubject[] = [
  "daily",
  "work",
  "travel",
  "city",
  "hobbies",
  "technology",
  "culture",
  "other",
];

/** Returns a valid subject key, or "other" when the value is unknown. */
export function normalizeSubject(value: unknown): TestSubject {
  return typeof value === "string" &&
    (TEST_SUBJECTS as readonly string[]).includes(value)
    ? (value as TestSubject)
    : "other";
}

/** Returns a valid difficulty, or the part default when the value is unknown. */
export function normalizeLevel(value: unknown, part: Part): Difficulty {
  return typeof value === "string" &&
    (DIFFICULTIES as readonly string[]).includes(value)
    ? (value as Difficulty)
    : defaultLevelForPart(part);
}

/** Part 1 is usually easy, Part 2 and Part 3 are medium unless set. */
export function defaultLevelForPart(part: Part): Difficulty {
  return part === 1 ? "easy" : "medium";
}

/** One practice test managed from the admin area. */
export interface PracticeTest {
  id: string;
  title: string;
  summary: string;
  subject: TestSubject;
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
  subject: TestSubject;
  updatedAt: string;
  questions: Question[];
}

/** One level for the whole test: the rounded average of its questions. */
export function testDifficulty(questions: Question[]): Difficulty {
  if (questions.length === 0) return "medium";
  const score: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3 };
  const total = questions.reduce(
    (sum, question) => sum + score[normalizeLevel(question.level, question.part)],
    0,
  );
  const average = total / questions.length;
  if (average < 1.6) return "easy";
  if (average < 2.4) return "medium";
  return "hard";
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

/** Picks another test for a retake, so the next test has new topics. */
export function pickRetakeTestId(
  tests: readonly PublicTest[],
  currentId: string,
): string {
  const first = tests[0];
  if (!first) return "";
  const start = tests.findIndex((test) => test.id === currentId);
  if (tests.length === 1 || start < 0) return first.id;
  const subject = normalizeSubject(tests[start]!.subject);
  // Prefer the next test with the same subject, then rotate through all tests.
  for (let step = 1; step < tests.length; step += 1) {
    const candidate = tests[(start + step) % tests.length]!;
    if (normalizeSubject(candidate.subject) === subject) return candidate.id;
  }
  return tests[(start + 1) % tests.length]!.id;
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
    subject: "daily",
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
  const subject = raw.subject
    ? normalizeSubject(raw.subject)
    : (options.existing?.subject ?? "other");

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

    const existingLevel = options.existing?.questions.find(
      (question) => question.id === id,
    )?.level;
    const level =
      item.level !== undefined
        ? normalizeLevel(item.level, part)
        : existingLevel && (DIFFICULTIES as readonly string[]).includes(existingLevel)
          ? existingLevel
          : defaultLevelForPart(part);

    questions.push({
      id,
      part,
      topic,
      level,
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
      subject,
      active,
      createdAt: options.existing?.createdAt ?? now,
      updatedAt: now,
      questions,
    },
  };
}
