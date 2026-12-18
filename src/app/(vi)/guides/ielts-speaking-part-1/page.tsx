import type { ReactElement } from "react";

import { GuidePage } from "@/components/guides/GuidePage";
import { Part1Content } from "@/components/guides/content/Part1Content";
import { buildGuideMetadata, getGuide } from "@/lib/guides";

export const metadata = buildGuideMetadata("ielts-speaking-part-1");

export default function IeltsSpeakingPart1Page(): ReactElement {
  return (
    <GuidePage guide={getGuide("ielts-speaking-part-1")}>
      <Part1Content />
    </GuidePage>
  );
}
