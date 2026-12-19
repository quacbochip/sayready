"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";

import {
  DIFFICULTIES,
  type Difficulty,
  type Part,
} from "@/lib/questions";
import {
  TEST_SUBJECTS,
  defaultLevelForPart,
  normalizeSubject,
  type PracticeTest,
  type TestSubject,
} from "@/lib/tests/schema";

const SUBJECT_LABELS: Record<TestSubject, string> = {
  daily: "Daily life & health",
  work: "Work & study",
  travel: "Travel & food",
  city: "City & environment",
  hobbies: "Hobbies & media",
  technology: "Technology",
  culture: "Culture & festivals",
  other: "Other",
};

const PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-all hover:bg-ink-2 disabled:cursor-not-allowed disabled:opacity-50";
const SECONDARY =
  "inline-flex items-center justify-center gap-2 rounded-full bg-transparent px-5 py-3 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50";
const FIELD =
  "w-full rounded-xl border-0 bg-white/80 px-3.5 py-2.5 text-sm leading-relaxed text-ink ring-1 ring-line placeholder:text-muted/50 focus:ring-2 focus:ring-ink focus:outline-none";
const LABEL = "block text-xs font-semibold text-ink/70";

interface DraftQuestion {
  key: string;
  id?: string;
  part: Part;
  level: Difficulty;
  topic: string;
  prompt: string;
  hint: string;
  bullets: string;
  answerSeconds: number;
}

export interface TestEditorProps {
  initial: PracticeTest | null;
  onCancel: () => void;
  onSaved: (test: PracticeTest, created: boolean) => void;
}

function defaultAnswerSeconds(part: Part): number {
  if (part === 2) return 120;
  if (part === 3) return 45;
  return 30;
}

function newKey(): string {
  return `q-${Math.random().toString(36).slice(2, 10)}`;
}

function emptyDraft(part: Part): DraftQuestion {
  return {
    key: newKey(),
    part,
    level: defaultLevelForPart(part),
    topic: "",
    prompt: "",
    hint: "",
    bullets: "",
    answerSeconds: defaultAnswerSeconds(part),
  };
}

function toDrafts(test: PracticeTest | null): DraftQuestion[] {
  if (!test) {
    return [
      emptyDraft(1),
      emptyDraft(1),
      emptyDraft(1),
      emptyDraft(2),
      emptyDraft(3),
      emptyDraft(3),
      emptyDraft(3),
    ];
  }
  return test.questions.map((question) => ({
    key: question.id,
    id: question.id,
    part: question.part,
    level: question.level ?? defaultLevelForPart(question.part),
    topic: question.topic,
    prompt: question.prompt,
    hint: question.hint,
    bullets: (question.bullets ?? []).join("\n"),
    answerSeconds: question.answerSeconds,
  }));
}

/** Form for creating or editing one practice test. */
export function TestEditor({ initial, onCancel, onSaved }: TestEditorProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [subject, setSubject] = useState<TestSubject>(
    normalizeSubject(initial?.subject),
  );
  const [drafts, setDrafts] = useState<DraftQuestion[]>(() =>
    toDrafts(initial),
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const updateDraft = (
    key: string,
    patch: Partial<DraftQuestion>,
  ) => {
    setDrafts((current) =>
      current.map((draft) =>
        draft.key === key ? { ...draft, ...patch } : draft,
      ),
    );
  };

  const changePart = (key: string, part: Part) => {
    updateDraft(key, {
      part,
      level: defaultLevelForPart(part),
      answerSeconds: defaultAnswerSeconds(part),
    });
  };

  const removeDraft = (key: string) => {
    setDrafts((current) => current.filter((draft) => draft.key !== key));
  };

  const addDraft = (part: Part) => {
    setDrafts((current) => [...current, emptyDraft(part)]);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSaving(true);
    const payload = {
      title: title.trim(),
      summary: summary.trim(),
      subject,
      questions: drafts.map((draft) => ({
        ...(draft.id ? { id: draft.id } : {}),
        part: draft.part,
        level: draft.level,
        topic: draft.topic.trim(),
        prompt: draft.prompt.trim(),
        hint: draft.hint.trim(),
        answerSeconds: Number(draft.answerSeconds) || defaultAnswerSeconds(draft.part),
        ...(draft.part === 2
          ? {
              prepSeconds: 60,
              bullets: draft.bullets
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean),
            }
          : {}),
      })),
    };

    try {
      const response = await fetch(
        initial ? `/api/admin/tests/${initial.id}` : "/api/admin/tests",
        {
          method: initial ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json().catch(() => ({}))) as {
        test?: PracticeTest;
        error?: string;
      };
      if (response.status === 401) {
        window.location.reload();
        return;
      }
      if (!response.ok || !data.test) {
        throw new Error(data.error || "We could not save the test.");
      }
      onSaved(data.test, !initial);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "We could not save the test. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="animate-fade-up">
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-cream hover:text-ink"
      >
        <ArrowLeft size={15} aria-hidden />
        Back to all tests
      </button>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
            {initial ? "Edit test" : "New test"}
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold leading-tight tracking-[-0.025em] text-ink sm:text-4xl">
            {initial ? "Update this test." : "Build a new mock test."}
          </h1>
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-5 rounded-2xl bg-accent-soft px-4 py-3 text-sm leading-relaxed text-ink/90 ring-1 ring-accent/20"
        >
          {error}
        </p>
      ) : null}

      <section className="mt-6 rounded-[1.6rem] bg-cream/80 p-5 ring-1 ring-line sm:p-6">
        <div className="grid gap-4">
          <div>
            <label htmlFor="test-title" className={LABEL}>
              Test title
            </label>
            <input
              id="test-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              placeholder="For example: Work, travel and daily routines"
              className={`${FIELD} mt-1.5`}
            />
          </div>
          <div>
            <label htmlFor="test-subject" className={LABEL}>
              Subject group
            </label>
            <select
              id="test-subject"
              value={subject}
              onChange={(event) =>
                setSubject(event.target.value as TestSubject)
              }
              className={`${FIELD} mt-1.5`}
            >
              {TEST_SUBJECTS.map((key) => (
                <option key={key} value={key}>
                  {SUBJECT_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="test-summary" className={LABEL}>
              Short description (optional)
            </label>
            <input
              id="test-summary"
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              maxLength={300}
              placeholder="One line about the topics in this test"
              className={`${FIELD} mt-1.5`}
            />
          </div>
        </div>
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
          Questions ({drafts.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          {([1, 2, 3] as const).map((part) => (
            <button
              key={part}
              type="button"
              onClick={() => addDraft(part)}
              className={`${SECONDARY} px-4 py-2 text-xs`}
            >
              <Plus size={13} aria-hidden />
              Part {part}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        A test needs at least one question for Part 1, Part 2 and Part 3.
        Questions are saved in part order.
      </p>

      <div className="mt-5 space-y-4">
        {drafts.map((draft, index) => (
          <section
            key={draft.key}
            className="rounded-[1.5rem] bg-cream p-5 ring-1 ring-line sm:p-6"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-paper">
                {index + 1}
              </span>
              <label className="text-xs font-semibold text-ink/70">
                <span className="sr-only">Part for question {index + 1}</span>
                <select
                  value={draft.part}
                  onChange={(event) =>
                    changePart(draft.key, Number(event.target.value) as Part)
                  }
                  className="rounded-full bg-white/80 px-3 py-2 text-xs font-semibold text-ink ring-1 ring-line focus:ring-2 focus:ring-ink focus:outline-none"
                >
                  <option value={1}>Part 1</option>
                  <option value={2}>Part 2 (cue card)</option>
                  <option value={3}>Part 3</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-ink/70">
                <span className="sr-only">Level for question {index + 1}</span>
                <select
                  value={draft.level}
                  onChange={(event) =>
                    updateDraft(draft.key, {
                      level: event.target.value as Difficulty,
                    })
                  }
                  className="rounded-full bg-white/80 px-3 py-2 text-xs font-semibold text-ink ring-1 ring-line focus:ring-2 focus:ring-ink focus:outline-none"
                >
                  {DIFFICULTIES.map((level) => (
                    <option key={level} value={level}>
                      {level[0].toUpperCase() + level.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-ink/70">
                Answer seconds
                <input
                  type="number"
                  min={10}
                  max={180}
                  value={draft.answerSeconds}
                  onChange={(event) =>
                    updateDraft(draft.key, {
                      answerSeconds: Number(event.target.value),
                    })
                  }
                  className="w-20 rounded-full bg-white/80 px-3 py-2 text-xs font-semibold text-ink ring-1 ring-line focus:ring-2 focus:ring-ink focus:outline-none"
                />
              </label>
              <button
                type="button"
                onClick={() => removeDraft(draft.key)}
                aria-label={`Remove question ${index + 1}`}
                className="ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-muted transition-colors hover:bg-accent-soft hover:text-accent"
              >
                <Trash2 size={14} aria-hidden />
                Remove
              </button>
            </div>

            <div className="mt-4 grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`${draft.key}-topic`}
                    className={LABEL}
                  >
                    Topic label
                  </label>
                  <input
                    id={`${draft.key}-topic`}
                    value={draft.topic}
                    onChange={(event) =>
                      updateDraft(draft.key, { topic: event.target.value })
                    }
                    maxLength={80}
                    placeholder={
                      draft.part === 2 ? "A memorable trip" : "Free time"
                    }
                    className={`${FIELD} mt-1.5`}
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${draft.key}-hint`}
                    className={LABEL}
                  >
                    Tip shown after the question (optional)
                  </label>
                  <input
                    id={`${draft.key}-hint`}
                    value={draft.hint}
                    onChange={(event) =>
                      updateDraft(draft.key, { hint: event.target.value })
                    }
                    maxLength={400}
                    placeholder="Give one reason and an example."
                    className={`${FIELD} mt-1.5`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${draft.key}-prompt`}
                  className={LABEL}
                >
                  {draft.part === 2 ? "Cue card prompt" : "Question text"}
                </label>
                <textarea
                  id={`${draft.key}-prompt`}
                  value={draft.prompt}
                  onChange={(event) =>
                    updateDraft(draft.key, { prompt: event.target.value })
                  }
                  rows={2}
                  maxLength={600}
                  placeholder={
                    draft.part === 2
                      ? "Describe a trip you remember well."
                      : "What do you usually do in your free time?"
                  }
                  className={`${FIELD} mt-1.5 resize-y`}
                />
              </div>

              {draft.part === 2 ? (
                <div>
                  <label
                    htmlFor={`${draft.key}-bullets`}
                    className={LABEL}
                  >
                    “You should say” points (one per line)
                  </label>
                  <textarea
                    id={`${draft.key}-bullets`}
                    value={draft.bullets}
                    onChange={(event) =>
                      updateDraft(draft.key, { bullets: event.target.value })
                    }
                    rows={4}
                    placeholder={
                      "where you went\nwho you went with\nwhat you did there\nand explain why you remember it"
                    }
                    className={`${FIELD} mt-1.5 resize-y`}
                  />
                </div>
              ) : null}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={saving} className={PRIMARY}>
          <Save size={15} aria-hidden />
          {saving
            ? "Saving…"
            : initial
              ? "Save changes"
              : "Add test"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className={SECONDARY}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
