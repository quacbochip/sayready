import type { ReactNode } from "react";

export interface AnswerCardProps {
  eyebrow: string;
  title: string;
  icon: ReactNode;
  children: ReactNode;
}

/** Card shell used by every answer step. */
export function AnswerCard({
  eyebrow,
  title,
  icon,
  children,
}: AnswerCardProps) {
  return (
    <section className="rounded-[2rem] bg-white/55 p-6 ring-1 ring-line sm:p-8">
      <div className="flex items-center gap-3">
        {icon}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-accent">
            {eyebrow}
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-ink">
            {title}
          </h2>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
