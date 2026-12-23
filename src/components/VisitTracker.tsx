"use client";

import { useEffect } from "react";

import { recordSessionVisit } from "@/lib/stats-client";

/** Saves one site visit per browser session. Renders nothing. */
export function VisitTracker(): null {
  useEffect(() => {
    void recordSessionVisit();
  }, []);
  return null;
}
