import type { Metadata } from "next";
import type { ReactElement } from "react";

import { FontPreloads } from "@/components/FontPreloads";
import { FaqSection } from "@/components/home/FaqSection";
import { FinalCtaSection } from "@/components/home/FinalCtaSection";
import { HomeFooter } from "@/components/home/HomeFooter";
import { HomeHero } from "@/components/home/HomeHero";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { ScoringSection } from "@/components/home/ScoringSection";
import { StatsStrip } from "@/components/home/StatsStrip";
import { TestFormatSection } from "@/components/home/TestFormatSection";
import { LatestReport } from "@/components/LatestReport";
import { SiteHeader } from "@/components/SiteHeader";
import { getInitialLang } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";
import { buildHomeJsonLd, serializeJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = buildPageMetadata({
  title: "SayThi — Check your speaking level free now",
  absoluteTitle: true,
  description:
    "Take a free IELTS-style speaking mock test. Answer 7 questions by voice or typing in about 8 minutes. Get an estimated band on four criteria and clear tips to improve.",
  path: "/",
  socialTitle: "SayThi — Check your speaking level free now",
});

/** Landing page for the SayThi IELTS-style speaking mock test. */
export default async function Home(): Promise<ReactElement> {
  const lang = await getInitialLang("en");
  return (
    <>
      <FontPreloads italic lang={lang} />
      <SiteHeader />
      <main id="main-content" className="flex-1 overflow-hidden">
        <HomeHero />
        <StatsStrip />
        <LatestReport />
        <HowItWorksSection />
        <TestFormatSection />
        <ScoringSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <HomeFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildHomeJsonLd()) }}
      />
    </>
  );
}
