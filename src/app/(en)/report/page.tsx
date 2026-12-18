import type { Metadata } from "next";

import { ReportPageClient } from "@/components/ReportPageClient";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Your speaking report",
  description:
    "Your estimated IELTS-style speaking band, criterion scores and personal tips.",
};

export default function ReportPage() {
  return (
    <>
      <SiteHeader />
      <div className="flex-1">
        <ReportPageClient />
      </div>
    </>
  );
}
