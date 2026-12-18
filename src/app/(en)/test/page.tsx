import type { Metadata } from "next";

import { TestExperience } from "@/components/TestExperience";

export const metadata: Metadata = {
  title: "Speaking mock test",
  description:
    "Take an IELTS-style speaking mock test with timed questions, voice answers and an estimated band score.",
};

export default function TestPage() {
  return <TestExperience />;
}
