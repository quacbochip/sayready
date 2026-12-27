import type { Metadata } from "next";

import { FontPreloads } from "@/components/FontPreloads";
import { ReportPageClient } from "@/components/ReportPageClient";
import { SiteHeader } from "@/components/SiteHeader";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Your speaking report",
  description:
    "Your estimated IELTS-style speaking band, criterion scores and personal tips.",
  path: "/report",
});

export default function ReportPage() {
  return (
    <>
      <SiteHeader />
      <FontPreloads />
      <div className="flex-1">
        <ReportPageClient />
      </div>
    </>
  );
}
