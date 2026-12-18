import type { ReactElement } from "react";

import { GuidePage } from "@/components/guides/GuidePage";
import { VstepContent } from "@/components/guides/content/VstepContent";
import { buildGuideMetadata, getGuide } from "@/lib/guides";

export const metadata = buildGuideMetadata("vstep-speaking-la-gi");

export default function VstepSpeakingPage(): ReactElement {
  return (
    <GuidePage guide={getGuide("vstep-speaking-la-gi")}>
      <VstepContent />
    </GuidePage>
  );
}
