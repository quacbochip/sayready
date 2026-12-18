import type { ReactElement, ReactNode } from "react";

import { HomeFooter } from "@/components/home/HomeFooter";
import { SiteHeader } from "@/components/SiteHeader";

/** Props for a simple legal or information page. */
export interface LegalPageProps {
  eyebrow: string;
  title: string;
  intro?: string;
  updated?: string;
  children: ReactNode;
}

/** Page layout with the site header, readable text column, and footer. */
export function LegalPage({
  eyebrow,
  title,
  intro,
  updated,
  children,
}: LegalPageProps): ReactElement {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
          <div className="animate-fade-up">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
              {eyebrow}
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
              {title}
            </h1>
            {intro ? (
              <p className="mt-4 text-base leading-relaxed text-muted">
                {intro}
              </p>
            ) : null}
            {updated ? (
              <p className="mt-2 text-xs text-muted/80">Last updated: {updated}</p>
            ) : null}
          </div>

          <article className="mt-9 space-y-8 text-[15px] leading-relaxed text-ink/80 [&_a]:font-semibold [&_a]:text-accent [&_a]:underline-offset-4 hover:[&_a]:underline [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] [&_h2]:text-ink [&_li]:mt-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
            {children}
          </article>
        </div>
      </main>
      <HomeFooter />
    </>
  );
}
