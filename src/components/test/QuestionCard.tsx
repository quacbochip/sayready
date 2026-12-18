import { Clock, Lightbulb, NotebookPen } from "lucide-react";

import type { Question } from "@/lib/questions";

export interface QuestionCardProps {
  question: Question;
  notes: string;
  showNotes: boolean;
}

/** Question or Part 2 cue card with an optional notes reminder. */
export function QuestionCard({
  question,
  notes,
  showNotes,
}: QuestionCardProps) {
  return (
    <>
      <section className="rounded-[2rem] bg-cream p-6 shadow-[0_20px_50px_-40px_rgba(20,38,31,0.45)] ring-1 ring-line sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-sage px-3 py-1 text-[11px] font-bold uppercase tracking-[0.13em] text-ink/70">
            {question.topic}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
            <Clock size={14} aria-hidden />
            {question.part === 2
              ? "1 min prep · up to 2 min speaking"
              : `Up to ${question.answerSeconds} seconds`}
          </span>
        </div>

        {question.part === 2 ? (
          <>
            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
              Cue card
            </p>
            <h2 className="mt-2 font-display text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[2.35rem]">
              {question.prompt}
            </h2>
            <p className="mt-5 text-sm font-semibold text-ink/80">
              You should say:
            </p>
            <ul className="mt-3 space-y-2.5">
              {(question.bullets ?? []).map((bullet) => (
                <li
                  key={bullet}
                  className="flex gap-3 text-[15px] leading-relaxed text-ink/80"
                >
                  <span
                    aria-hidden
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-accent-soft/70 p-4 text-sm leading-relaxed text-ink/80 ring-1 ring-accent/10">
              <Lightbulb
                size={16}
                className="mt-0.5 shrink-0 text-accent"
                aria-hidden
              />
              <p>
                <span className="font-semibold text-ink">Tip:</span>{" "}
                {question.hint}
              </p>
            </div>
          </>
        ) : (
          <>
            <p className="mt-6 text-sm text-muted">The examiner asks:</p>
            <h2 className="mt-3 font-display text-[2.05rem] font-semibold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[2.65rem]">
              {question.prompt}
            </h2>
            <div className="mt-7 flex items-start gap-2.5 rounded-2xl bg-white/70 p-4 text-sm leading-relaxed text-ink/80 ring-1 ring-line">
              <Lightbulb
                size={16}
                className="mt-0.5 shrink-0 text-accent"
                aria-hidden
              />
              <p>
                <span className="font-semibold text-ink">Tip:</span>{" "}
                {question.hint}
              </p>
            </div>
          </>
        )}
      </section>

      {showNotes ? (
        <div className="mt-4 rounded-2xl bg-lime/35 p-4 ring-1 ring-ink/5">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink/55">
            <NotebookPen size={13} aria-hidden />
            Your notes
          </p>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink/80">
            {notes}
          </p>
        </div>
      ) : null}
    </>
  );
}
