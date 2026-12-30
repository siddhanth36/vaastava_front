/**
 * The Vaastava emblem — a temple peak rising over an open lotus bowl, drawn in champagne gold.
 */
export function Mark({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 64 40"
      fill="none"
      stroke="var(--color-saffron)"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <path d="M14 21 32 4l18 17" strokeWidth="2.4" />
      <path d="M23 21 32 12.5 41 21" strokeWidth="1.4" />
      <path d="M3 24c10 11 48 11 58 0" strokeWidth="2" />
      <path d="M15 27.5c8 5 26 5 34 0" strokeWidth="1.2" opacity=".75" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <Mark className="h-7 w-auto" />
      <span className="text-[1.02rem] font-light uppercase leading-none tracking-[0.34em]">Vaastava</span>
    </span>
  );
}
