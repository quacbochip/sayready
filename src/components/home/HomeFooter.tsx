import type { ReactElement } from "react";
import Link from "next/link";

import { Logo } from "@/components/Logo";

/** Site footer with navigation links and the independence disclaimer. */
export function HomeFooter(): ReactElement {
  return (
    <footer className="border-t border-line bg-cream/50">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="flex flex-col gap-7 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              A calmer way to practise English speaking tests. Speak, get a
              score, and know what to fix next.
            </p>
          </div>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted"
          >
            <Link
              href="/#how-it-works"
              className="transition-colors hover:text-ink"
            >
              How it works
            </Link>
            <Link href="/#format" className="transition-colors hover:text-ink">
              Test format
            </Link>
            <Link href="/#scoring" className="transition-colors hover:text-ink">
              Scoring
            </Link>
            <Link href="/report" className="transition-colors hover:text-ink">
              My report
            </Link>
            <Link href="/test" className="transition-colors hover:text-ink">
              Start a mock test
            </Link>
          </nav>
        </div>
        <p className="mt-8 max-w-4xl border-t border-line pt-6 text-xs leading-relaxed text-muted/80">
          SayReady is an independent practice tool. It is not affiliated with or
          endorsed by IELTS, the British Council, IDP, or Cambridge University
          Press &amp; Assessment. Band scores are practice estimates, not
          official results.
        </p>
      </div>
    </footer>
  );
}
