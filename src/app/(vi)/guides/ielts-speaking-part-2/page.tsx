import type { ReactElement } from "react";

import { GuidePage } from "@/components/guides/GuidePage";
import { Part2Content } from "@/components/guides/content/Part2Content";
import { buildGuideMetadata, getGuide } from "@/lib/guides";

export const metadata = buildGuideMetadata("ielts-speaking-part-2");

export default function IeltsSpeakingPart2Page(): ReactElement {
  return (
    <GuidePage guide={getGuide("ielts-speaking-part-2")}>
      <Part2Content />
    </GuidePage>
  );
}
