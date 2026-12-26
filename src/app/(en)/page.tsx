import type { ReactElement } from "react";

import { FinalCtaSection } from "@/components/home/FinalCtaSection";
import { HomeFooter } from "@/components/home/HomeFooter";
import { HomeHero } from "@/components/home/HomeHero";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { ScoringSection } from "@/components/home/ScoringSection";
import { StatsStrip } from "@/components/home/StatsStrip";
import { TestFormatSection } from "@/components/home/TestFormatSection";
import { LatestReport } from "@/components/LatestReport";
import { SiteHeader } from "@/components/SiteHeader";

/** Landing page for the SayThi IELTS-style speaking mock test. */
export default function Home(): ReactElement {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1 overflow-hidden">
        <HomeHero />
        <StatsStrip />
        <LatestReport />
        <HowItWorksSection />
        <TestFormatSection />
        <ScoringSection />
        <FinalCtaSection />
      </main>
      <HomeFooter />
    </>
  );
}
