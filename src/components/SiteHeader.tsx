"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { AuthControls } from "@/components/AuthControls";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useI18n } from "@/lib/i18n/provider";

import { Logo } from "./Logo";

export function SiteHeader() {
  const { t } = useI18n();
  return (
    <header className="no-print sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-1.5 px-4 sm:gap-3 sm:px-8">
        <Logo />
        <nav
          aria-label={t("nav.main")}
          className="hidden items-center gap-5 text-sm font-medium text-muted md:flex"
        >
          <Link href="/#how-it-works" className="transition-colors hover:text-ink">
            {t("nav.howItWorks")}
          </Link>
          <Link href="/#format" className="transition-colors hover:text-ink">
            {t("nav.testFormat")}
          </Link>
          <Link href="/#scoring" className="transition-colors hover:text-ink">
            {t("nav.scoring")}
          </Link>
          <Link href="/report" className="transition-colors hover:text-ink">
            {t("nav.myReport")}
          </Link>
          <Link href="/progress" className="transition-colors hover:text-ink">
            {t("nav.progress")}
          </Link>
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <AuthControls />
          {/* Hidden on small phones so the Start test button fits. */}
          <span className="hidden sm:inline-flex">
            <LanguageToggle />
          </span>
          <Link
            href="/test"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-ink px-2.5 py-2.5 text-xs font-semibold text-paper transition-all hover:bg-ink-2 sm:px-5 sm:text-sm"
          >
            <span className="sm:hidden">{t("nav.startTest")}</span>
            <span className="hidden sm:inline">{t("nav.startTestLong")}</span>
            <ArrowRight size={15} strokeWidth={2.2} aria-hidden className="hidden sm:block" />
          </Link>
        </div>
      </div>
    </header>
  );
}
