import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Logo } from "./Logo";

export function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Logo />
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-7 text-sm font-medium text-muted md:flex"
        >
          <Link href="/#how-it-works" className="transition-colors hover:text-ink">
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
        </nav>
        <Link
          href="/test"
          className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition-all hover:bg-ink-2 sm:px-5"
        >
          <span className="sm:hidden">Start test</span>
          <span className="hidden sm:inline">Start a mock test</span>
          <ArrowRight size={15} strokeWidth={2.2} aria-hidden />
        </Link>
      </div>
    </header>
  );
}
