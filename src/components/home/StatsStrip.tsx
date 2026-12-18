import type { ReactElement } from "react";

import { STATS } from "./home-content";

/** Short row of test facts shown under the hero. */
export function StatsStrip(): ReactElement {
  return (
    <section
      aria-label="Test at a glance"
      className="border-y border-line bg-cream/65"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-y-7 px-5 py-8 sm:px-8 md:grid-cols-4 md:gap-y-0 md:divide-x md:divide-line">
        {STATS.map((stat, index) => (
          <div
            key={stat.label}
            className={`flex items-baseline gap-3 md:px-6 ${
              index === 0 ? "md:pl-0" : ""
            } ${index === STATS.length - 1 ? "md:pr-0" : ""}`}
          >
            <span className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
              {stat.value}
            </span>
            <span className="max-w-[10rem] text-xs leading-snug text-muted sm:text-sm">
              {stat.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
