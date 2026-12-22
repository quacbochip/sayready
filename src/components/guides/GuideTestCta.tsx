"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { captureEvent } from "@/lib/analytics";

/** Props for the test links shown at the bottom of a guide page. */
interface GuideTestCtaProps {
  slug: string;
  /** Shows both the quick-practice and the full-mock buttons. */
  quickCta?: boolean;
}

/** Guide call-to-action links that report which guide sent the user to the test. */
export function GuideTestCta({
  slug,
  quickCta = false,
}: GuideTestCtaProps): ReactElement {
  if (quickCta) {
    return (
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Link
          href="/test?mode=quick"
          onClick={() =>
            captureEvent("guide_cta_clicked", { slug, mode: "quick" })
          }
          className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
        >
          Luyện nhanh 4 phút
          <ArrowRight size={15} strokeWidth={2.2} aria-hidden />
        </Link>
        <Link
          href="/test"
          onClick={() =>
            captureEvent("guide_cta_clicked", { slug, mode: "full" })
          }
          className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-ink/80 ring-1 ring-line transition-colors hover:bg-cream hover:text-ink"
        >
          Thi thử đầy đủ
        </Link>
      </div>
    );
  }

  return (
    <Link
      href="/test"
      onClick={() => captureEvent("guide_cta_clicked", { slug, mode: "full" })}
      className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
    >
      Bắt đầu thi thử
      <ArrowRight size={15} strokeWidth={2.2} aria-hidden />
    </Link>
  );
}
