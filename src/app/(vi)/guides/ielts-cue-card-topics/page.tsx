import type { ReactElement } from "react";

import { GuidePage } from "@/components/guides/GuidePage";
import { CueCardContent } from "@/components/guides/content/CueCardContent";
import { buildGuideMetadata, getGuide } from "@/lib/guides";

export const metadata = buildGuideMetadata("ielts-cue-card-topics");

export default function IeltsCueCardTopicsPage(): ReactElement {
  return (
    <GuidePage guide={getGuide("ielts-cue-card-topics")}>
      <CueCardContent />
    </GuidePage>
  );
}
