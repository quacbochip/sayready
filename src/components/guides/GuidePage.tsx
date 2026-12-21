import type { ReactElement, ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { HomeFooter } from "@/components/home/HomeFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { formatGuideDate, GUIDES_LIST, type Guide } from "@/lib/guides";
import { buildGuideJsonLd, serializeJsonLd } from "@/lib/structured-data";

/** Props for a Vietnamese guide article page. */
interface GuidePageProps {
  guide: Guide;
  children: ReactNode;
  /** Shows both the quick-practice and the full-mock buttons in the call-to-action box. */
  quickCta?: boolean;
}

const PROSE_CLASSES =
  "mt-9 space-y-8 text-[15px] leading-relaxed text-ink/80 [&_a]:font-semibold [&_a]:text-accent [&_a]:underline-offset-4 hover:[&_a]:underline [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] [&_h2]:text-ink [&_h3]:font-semibold [&_h3]:text-ink [&_li]:mt-2 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5";

/** Layout for a Vietnamese guide page: header, article column, related guides and footer. */
export function GuidePage({
  guide,
  children,
  quickCta = false,
}: GuidePageProps): ReactElement {
  const related = GUIDES_LIST.filter((item) => item.slug !== guide.slug);

  return (
    <>
      <SiteHeader />
      <main lang="vi" className="flex-1">
        <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
          <div className="animate-fade-up">
            <nav
              aria-label="Đường dẫn"
              className="flex flex-wrap items-center gap-1.5 text-xs text-muted"
            >
              <Link href="/" className="transition-colors hover:text-ink">
                Trang chủ
              </Link>
              <span aria-hidden>/</span>
              <Link href="/guides" className="transition-colors hover:text-ink">
                Hướng dẫn
              </Link>
              <span aria-hidden>/</span>
              <span className="text-ink/70">{guide.label}</span>
            </nav>
            <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
              Hướng dẫn
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[2.75rem]">
              {guide.heading}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted">
              {guide.description}
            </p>
            <p className="mt-2 text-xs text-muted/80">
              Cập nhật {formatGuideDate(guide.updated)} · {guide.readMinutes} phút
              đọc
            </p>
          </div>

          <article className={PROSE_CLASSES}>{children}</article>

          <aside className="mt-12 rounded-3xl border border-line bg-cream p-6 sm:p-8">
            <p className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
              Luyện nói ngay trên SayThi
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Làm một bài thi thử IELTS Speaking gồm 3 phần, trả lời bằng giọng
              nói hoặc gõ chữ, rồi nhận điểm ước lượng và góp ý cụ thể. Miễn
              phí, không cần tài khoản.
            </p>
            {quickCta ? (
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/test?mode=quick"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
                >
                  Luyện nhanh 4 phút
                  <ArrowRight size={15} strokeWidth={2.2} aria-hidden />
                </Link>
                <Link
                  href="/test"
                  className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-ink/80 ring-1 ring-line transition-colors hover:bg-cream hover:text-ink"
                >
                  Thi thử đầy đủ
                </Link>
              </div>
            ) : (
              <Link
                href="/test"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
              >
                Bắt đầu thi thử
                <ArrowRight size={15} strokeWidth={2.2} aria-hidden />
              </Link>
            )}
          </aside>

          <section className="mt-12" aria-labelledby="related-guides">
            <h2
              id="related-guides"
              className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink"
            >
              Bài viết khác
            </h2>
            <ul className="mt-4 space-y-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/guides/${item.slug}`}
                    className="group block rounded-2xl border border-line bg-cream/60 p-4 transition-colors hover:border-ink/30 hover:bg-cream"
                  >
                    <span className="font-semibold text-ink">
                      {item.label}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted">
                      {item.description}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
      <HomeFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildGuideJsonLd(guide)) }}
      />
    </>
  );
}
