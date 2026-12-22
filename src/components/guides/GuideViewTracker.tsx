"use client";

import { useEffect } from "react";

import { captureEvent } from "@/lib/analytics";

/** Sends one PostHog guide view event when a guide page opens. */
export function GuideViewTracker({ slug }: { slug: string }): null {
  useEffect(() => {
    captureEvent("guide_viewed", { slug });
  }, [slug]);

  return null;
}
