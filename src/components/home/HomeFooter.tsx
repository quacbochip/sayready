"use client";

import type { ReactElement } from "react";
import Link from "next/link";

import { LanguageToggle } from "@/components/LanguageToggle";
import { Logo } from "@/components/Logo";
import { formatDateLang } from "@/lib/i18n";
import { CONTACT_EMAIL, LEGAL_UPDATED } from "@/lib/legal";
import { useI18n } from "@/lib/i18n/provider";

/** Site footer with navigation links and the independence disclaimer. */
export function HomeFooter(): ReactElement {
  const { lang, t } = useI18n();
  return (
    <footer className="border-t border-line bg-cream/50">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex flex-col gap-7 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {t("footer.tagline")}
            </p>
            {/* The header hides the switch on small phones, so it lives here. */}
            <div className="mt-4 sm:hidden">
              <LanguageToggle />
            </div>
          </div>
          <nav
            aria-label={t("nav.footer")}
            className="flex max-w-md flex-wrap gap-x-6 gap-y-2 text-sm text-muted"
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
            <Link href="/progress" className="transition-colors hover:text-ink">
              {t("nav.progress")}
            </Link>
            <Link href="/guides" className="transition-colors hover:text-ink">
              {t("footer.guides")}
            </Link>
            <Link
              href="/guides/part-1"
              className="transition-colors hover:text-ink"
            >
              {t("footer.part1")}
            </Link>
            <Link
              href="/guides/part-2"
              className="transition-colors hover:text-ink"
            >
              {t("footer.part2")}
            </Link>
            <Link
              href="/guides/part-3"
              className="transition-colors hover:text-ink"
            >
              {t("footer.part3")}
            </Link>
            <Link href="/about" className="transition-colors hover:text-ink">
              {t("footer.about")}
            </Link>
            <Link href="/privacy" className="transition-colors hover:text-ink">
              {t("footer.privacy")}
            </Link>
            <Link href="/terms" className="transition-colors hover:text-ink">
              {t("footer.terms")}
            </Link>
            <Link href="/contact" className="transition-colors hover:text-ink">
              {t("footer.contact")}
            </Link>
            <Link href="/test" className="transition-colors hover:text-ink">
              {t("nav.startTestLong")}
            </Link>
            {lang === "en" ? (
              <span className="w-full text-xs text-muted/80">
                {t("footer.guidesLangNote")}
              </span>
            ) : null}
          </nav>
        </div>
        <p className="mt-8 max-w-4xl border-t border-line pt-6 text-xs leading-relaxed text-muted">
          <span className="font-semibold text-ink/70">
            {t("footer.privacyLabel")}
          </span>{" "}
          {t("footer.privacyText")}{" "}
          <Link
            href="/privacy"
            className="font-semibold text-ink/70 underline-offset-2 hover:underline"
          >
            {t("footer.readPrivacy")}
          </Link>
          .
        </p>
        <p className="mt-3 max-w-4xl text-xs leading-relaxed text-muted">
          {t("footer.trademark")}
        </p>
        <p className="mt-3 text-xs text-muted">
          {t("footer.contact")}:{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="underline-offset-2 hover:underline">
            {CONTACT_EMAIL}
          </a>{" "}
          · {t("footer.policiesUpdated", {
            date: formatDateLang(LEGAL_UPDATED, lang),
          })}
        </p>
      </div>
    </footer>
  );
}
