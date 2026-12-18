import type { ReactElement } from "react";

import { GuidePage } from "@/components/guides/GuidePage";
import { PronunciationContent } from "@/components/guides/content/PronunciationContent";
import { buildGuideMetadata, getGuide } from "@/lib/guides";

export const metadata = buildGuideMetadata("pronunciation-errors-vietnamese");

export default function PronunciationErrorsPage(): ReactElement {
  return (
    <GuidePage guide={getGuide("pronunciation-errors-vietnamese")}>
      <PronunciationContent />
    </GuidePage>
  );
}
