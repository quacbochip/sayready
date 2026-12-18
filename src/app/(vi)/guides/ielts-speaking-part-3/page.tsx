import type { ReactElement } from "react";

import { GuidePage } from "@/components/guides/GuidePage";
import { Part3Content } from "@/components/guides/content/Part3Content";
import { buildGuideMetadata, getGuide } from "@/lib/guides";

export const metadata = buildGuideMetadata("ielts-speaking-part-3");

export default function IeltsSpeakingPart3Page(): ReactElement {
  return (
    <GuidePage guide={getGuide("ielts-speaking-part-3")}>
      <Part3Content />
    </GuidePage>
  );
}
