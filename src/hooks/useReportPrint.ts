"use client";

import { useCallback } from "react";

/**
 * Opens all answer details before printing, then restores their state.
 */
export function useReportPrint(): () => void {
  return useCallback(() => {
    const details = Array.from(
      document.querySelectorAll<HTMLDetailsElement>(
        "details[data-answer-details]",
      ),
    );
    const opened = details.filter((item) => !item.open);
    opened.forEach((item) => {
      item.open = true;
    });
    window.print();
    opened.forEach((item) => {
      item.open = false;
    });
  }, []);
}
