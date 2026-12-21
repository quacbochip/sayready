import type { ReactElement } from "react";

import { GuidePage } from "@/components/guides/GuidePage";
import { PartGuideContent } from "@/components/guides/content/PartGuideContent";
import { buildGuideMetadata, getGuide } from "@/lib/guides";
import { getPartGuide } from "@/lib/part-guides";

export const metadata = buildGuideMetadata("part-2");

export default function Part2QuickGuidePage(): ReactElement {
  return (
    <GuidePage guide={getGuide("part-2")} quickCta>
      <PartGuideContent data={getPartGuide("part-2")} />
    </GuidePage>
  );
}
