import { Check } from "lucide-react";

import { PART_META, type Question } from "@/lib/questions";

export interface TestProgressProps {
  questions: Question[];
  currentQuestion: Question;
  currentIndex: number;
  answeredCount: number;
}

/** Part title, question counter, and per-part progress bars. */
export function TestProgress({
  questions,
  currentQuestion,
  currentIndex,
  answeredCount,
}: TestProgressProps) {
  const partMeta = PART_META[currentQuestion.part];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
            IELTS-style speaking mock
          </p>
          <h1 className="mt-1.5 font-display text-[1.9rem] font-semibold leading-tight tracking-[-0.025em] text-ink sm:text-4xl">
            {partMeta.label}: {partMeta.title}
          </h1>
        </div>
        <p className="text-sm text-muted">
          <span className="font-semibold text-ink">{currentIndex + 1}</span> /{" "}
          {questions.length} questions
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-4" aria-label="Test progress">
        {([1, 2, 3] as const).map((part) => {
          const partQuestions = questions.filter((item) => item.part === part);
          const firstIndex = questions.findIndex((item) => item.part === part);
          const lastIndex = firstIndex + partQuestions.length - 1;
          const isActive = currentQuestion.part === part;
          const isDone = answeredCount > lastIndex;
          return (
            <div
              key={part}
              className={`rounded-2xl px-3 py-2.5 ring-1 transition-colors sm:px-4 sm:py-3 ${
                isActive
                  ? "bg-cream ring-ink/20 shadow-[0_12px_30px_-24px_rgba(20,38,31,0.55)]"
                  : isDone
                    ? "bg-cream/60 ring-line"
                    : "bg-transparent ring-line/80"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[10px] font-bold uppercase tracking-[0.14em] sm:text-[11px] ${
                    isActive
                      ? "text-accent"
                      : isDone
                        ? "text-ink/55"
                        : "text-muted/65"
                  }`}
                >
                  {PART_META[part].label}
                </span>
                {isDone ? (
                  <Check size={13} className="text-ink/45" aria-hidden />
                ) : isActive ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                ) : null}
              </div>
              <p
                className={`mt-0.5 hidden truncate text-xs sm:block ${
                  isActive ? "font-medium text-ink" : "text-muted"
                }`}
              >
                {PART_META[part].title}
              </p>
              <div className="mt-2 flex gap-1">
                {questions.map((item, index) => {
                  if (item.part !== part) return null;
                  const done = index < currentIndex;
                  const active = index === currentIndex;
                  return (
                    <span
                      key={item.id}
                      className={`h-1 flex-1 rounded-full ${
                        done
                          ? "bg-ink/70"
                          : active
                            ? "bg-accent"
                            : "bg-line"
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <span className="sr-only" aria-live="polite">
        {`Part ${currentQuestion.part}, question ${currentIndex + 1} of ${questions.length}`}
      </span>
    </div>
  );
}
