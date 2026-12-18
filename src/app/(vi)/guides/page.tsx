import type { Metadata } from "next";
import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { HomeFooter } from "@/components/home/HomeFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { formatGuideDate, GUIDES_LIST } from "@/lib/guides";
import { SITE_URL } from "@/lib/site";
import {
  buildGuidesIndexJsonLd,
  serializeJsonLd,
} from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Hướng dẫn luyện thi IELTS Speaking",
  description:
    "Hướng dẫn tiếng Việt cho IELTS Speaking Part 1, 2, 3: cấu trúc, cách trả lời, lỗi phát âm của người Việt, chủ đề cue card và bài thi VSTEP.",
  alternates: { canonical: `${SITE_URL}/guides` },
};

export default function GuidesPage(): ReactElement {
  return (
    <>
      <SiteHeader />
      <main lang="vi" className="flex-1">
        <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
          <div className="animate-fade-up">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
              Hướng dẫn
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
              Luyện IELTS Speaking rõ từng bước
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
              Các bài viết tiếng Việt về cấu trúc từng phần, cách trả lời, lỗi
              phát âm thường gặp và chủ đề luyện tập. Đọc xong, bạn có thể làm
              một bài thi thử để xem mình cần sửa gì.
            </p>
          </div>

          <ul className="mt-10 grid gap-5 sm:grid-cols-2">
            {GUIDES_LIST.map((guide) => (
              <li key={guide.slug}>
                <Link
                  href={`/guides/${guide.slug}`}
                  className="group flex h-full flex-col rounded-3xl border border-line bg-cream/70 p-6 transition-colors hover:border-ink/30 hover:bg-cream"
                >
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                    {guide.label}
                  </span>
                  <span className="mt-2 font-display text-xl font-semibold leading-snug tracking-[-0.02em] text-ink">
                    {guide.heading}
                  </span>
                  <span className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                    {guide.description}
                  </span>
                  <span className="mt-4 flex items-center justify-between text-xs text-muted">
                    <span>
                      Cập nhật {formatGuideDate(guide.updated)} ·{" "}
                      {guide.readMinutes} phút đọc
                    </span>
                    <ArrowRight
                      size={15}
                      strokeWidth={2.2}
                      aria-hidden
                      className="text-ink transition-transform group-hover:translate-x-1"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <aside className="mt-12 rounded-3xl border border-line bg-cream p-6 sm:p-8">
            <p className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
              Luyện nói ngay trên SayThi
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Làm một bài thi thử IELTS Speaking gồm 3 phần và nhận điểm ước
              lượng cùng góp ý cụ thể. Miễn phí, không cần tài khoản.
            </p>
            <Link
              href="/test"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
            >
              Bắt đầu thi thử
              <ArrowRight size={15} strokeWidth={2.2} aria-hidden />
            </Link>
          </aside>
        </div>
      </main>
      <HomeFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildGuidesIndexJsonLd()),
        }}
      />
    </>
  );
}
