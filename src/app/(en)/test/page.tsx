import type { Metadata } from "next";

import { FontPreloads } from "@/components/FontPreloads";
import { TestExperience } from "@/components/TestExperience";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Speaking mock test",
  description:
    "Take an IELTS-style speaking mock test with timed questions, voice answers and an estimated band score.",
  path: "/test",
});

export default function TestPage() {
  return (
    <>
      <FontPreloads italic />
      <TestExperience />
    </>
  );
}
