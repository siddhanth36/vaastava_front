import type { ReactNode } from "react";

/** Mono eyebrow label, e.g. "Our philosophy / 01". */
export function Label({ children, index, className = "", tone = "bronze" }: { children: ReactNode; index?: string; className?: string; tone?: "bronze" | "muted" | "light" }) {
  const color = tone === "bronze" ? "text-bronze-ink" : tone === "light" ? "text-bronze-light" : "opacity-70";
  return (
    <p className={`t-label flex items-center gap-3 ${color} ${className}`} data-reveal="up">
      <span aria-hidden className="inline-block h-px w-8 bg-current" />
      <span>{children}</span>
      {index && <span className="opacity-70">/ {index}</span>}
    </p>
  );
}
