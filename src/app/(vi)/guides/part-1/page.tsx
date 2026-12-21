import type { ReactElement } from "react";

import { GuidePage } from "@/components/guides/GuidePage";
import { PartGuideContent } from "@/components/guides/content/PartGuideContent";
import { buildGuideMetadata, getGuide } from "@/lib/guides";
import { getPartGuide } from "@/lib/part-guides";

export const metadata = buildGuideMetadata("part-1");

export default function Part1QuickGuidePage(): ReactElement {
  return (
    <GuidePage guide={getGuide("part-1")} quickCta>
      <PartGuideContent data={getPartGuide("part-1")} />
    </GuidePage>
  );
}
