import { CircleAlert } from "lucide-react";

export interface ErrorCalloutProps {
  message: string;
}

/** Shows an inline error message above an answer action. */
export function ErrorCallout({ message }: ErrorCalloutProps) {
  return (
    <div
      role="alert"
      className="mb-4 flex items-start gap-2.5 rounded-2xl bg-accent-soft px-4 py-3 text-sm leading-relaxed text-ink/90 ring-1 ring-accent/20"
    >
      <CircleAlert size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden />
      <p>{message}</p>
    </div>
  );
}
