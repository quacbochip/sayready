import type { Metadata } from "next";

import { ProgressHistory } from "@/components/ProgressHistory";
import { SiteHeader } from "@/components/SiteHeader";
import { HomeFooter } from "@/components/home/HomeFooter";

export const metadata: Metadata = {
  title: "Score history",
  description:
    "See your scores per criterion across your saved speaking tests and track progress over time.",
  robots: { index: false, follow: false },
};

export default function ProgressPage() {
  return (
    <>
      <SiteHeader />
      <div className="flex-1">
        <ProgressHistory />
      </div>
      <HomeFooter />
    </>
  );
}
