import type { Metadata } from "next";
import type { ReactElement } from "react";

import { FontPreloads } from "@/components/FontPreloads";
import { TestExperience } from "@/components/TestExperience";
import { getInitialLang } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Speaking mock test",
  description:
    "Take an IELTS-style speaking mock test with timed questions, voice answers and an estimated band score.",
  path: "/test",
});

export default async function TestPage(): Promise<ReactElement> {
  const lang = await getInitialLang("en");
  return (
    <>
      <FontPreloads italic lang={lang} />
      <TestExperience />
    </>
  );
}
