import type { Metadata } from "next";
import type { ReactElement } from "react";

import { FontPreloads } from "@/components/FontPreloads";
import { ReportPageClient } from "@/components/ReportPageClient";
import { SiteHeader } from "@/components/SiteHeader";
import { getInitialLang } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Your speaking report",
  description:
    "Your estimated IELTS-style speaking band, criterion scores and personal tips.",
  path: "/report",
});

export default async function ReportPage(): Promise<ReactElement> {
  const lang = await getInitialLang("en");
  return (
    <>
      <SiteHeader />
      <FontPreloads lang={lang} />
      <div className="flex-1">
        <ReportPageClient />
      </div>
    </>
  );
}
