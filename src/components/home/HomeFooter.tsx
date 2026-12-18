import type { ReactElement } from "react";
import Link from "next/link";

import { Logo } from "@/components/Logo";
import {
  CONTACT_EMAIL,
  LEGAL_UPDATED,
  TRADEMARK_DISCLAIMER,
} from "@/lib/legal";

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
            className="flex max-w-md flex-wrap gap-x-6 gap-y-2 text-sm text-muted"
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
            <Link href="/guides" className="transition-colors hover:text-ink">
              Hướng dẫn
            </Link>
            <Link href="/about" className="transition-colors hover:text-ink">
              About
            </Link>
            <Link href="/privacy" className="transition-colors hover:text-ink">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-ink">
              Terms of Use
            </Link>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="transition-colors hover:text-ink"
            >
              Contact
            </a>
            <Link href="/test" className="transition-colors hover:text-ink">
              Start a mock test
            </Link>
          </nav>
        </div>
        <p className="mt-8 max-w-4xl border-t border-line pt-6 text-xs leading-relaxed text-muted/80">
          <span className="font-semibold text-ink/70">Privacy:</span> Typing
          mode records no audio. Live captions use your browser&apos;s speech
          service. Our server sends recordings to Deepgram for transcription
          when it is configured, and does not keep them after transcription. A
          temporary copy stays in your browser for playback until you save the
          answer, re-record or leave the question. Reports stay in your
          browser.{" "}
          <Link
            href="/privacy"
            className="font-semibold text-ink/70 underline-offset-2 hover:underline"
          >
            Read the Privacy Policy
          </Link>
          .
        </p>
        <p className="mt-3 max-w-4xl text-xs leading-relaxed text-muted/80">
          {TRADEMARK_DISCLAIMER}
        </p>
        <p className="mt-3 text-xs text-muted/70">
          Contact:{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="underline-offset-2 hover:underline"
          >
            {CONTACT_EMAIL}
          </a>{" "}
          · Policies updated {LEGAL_UPDATED}.
        </p>
      </div>
    </footer>
  );
}
