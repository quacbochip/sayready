import Link from "next/link";
import { AudioLines } from "lucide-react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="SayReady home"
      className="group inline-flex items-center gap-2.5 rounded-xl"
    >
      <span
        className={`grid place-items-center rounded-[13px] bg-ink text-paper transition-transform duration-200 group-hover:-rotate-6 ${
          compact ? "h-8 w-8" : "h-9 w-9"
        }`}
      >
        <AudioLines size={compact ? 16 : 18} strokeWidth={2.4} aria-hidden />
      </span>
      <span
        className={`font-display font-semibold leading-none tracking-[-0.025em] text-ink ${
          compact ? "text-[1.35rem]" : "text-[1.55rem]"
        }`}
      >
        SayReady<span className="text-accent">.</span>
      </span>
    </Link>
  );
}
