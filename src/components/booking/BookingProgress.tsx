import { Check } from "lucide-react";

export type StepDef = { key: string; label: string; hint?: string };

/**
 * 01 — Select Consultation … 05 — Confirmation. Steps adapt to the chosen consultation
 * (no upload step when a floor plan is not used).
 */
export function BookingProgress({ steps, current }: { steps: StepDef[]; current: number }) {
  const pct = ((current + 1) / steps.length) * 100;
  return (
    <nav aria-label="Booking progress">
      {/* Compact bar on small screens */}
      <div className="lg:hidden">
        <p className="t-label flex justify-between text-ink-muted">
          <span>
            Step {String(current + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
          </span>
          <span className="text-terracotta-ink">{steps[current]?.label}</span>
        </p>
        <div className="mt-3 h-px bg-charcoal/15">
          <div className="h-px bg-saffron transition-[width] duration-700 ease-[var(--ease-out-expo)]" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Full list from lg */}
      <ol className="hidden border-t border-charcoal/15 lg:block">
        {steps.map((s, i) => {
          const state = i < current ? "done" : i === current ? "current" : "todo";
          return (
            <li
              key={s.key}
              aria-current={state === "current" ? "step" : undefined}
              className="grid grid-cols-[3rem_1fr_auto] items-center gap-3 border-b border-charcoal/15 py-4"
            >
              <span className={`t-label ${state === "todo" ? "text-ink-faint" : "text-terracotta-ink"}`}>{String(i + 1).padStart(2, "0")}</span>
              <span className={`font-serif text-[1.45rem] leading-tight transition-colors duration-500 ${state === "current" ? "text-ink" : state === "done" ? "text-ink-soft" : "text-ink-faint"}`}>
                {s.label}
                {s.hint && <span className="t-label ml-2 align-middle text-ink-faint">{s.hint}</span>}
              </span>
              <span
                aria-hidden
                className={`flex size-7 items-center justify-center rounded-full border transition-colors duration-500 ${
                  state === "done" ? "border-burgundy bg-burgundy text-ivory" : state === "current" ? "border-saffron bg-saffron/15" : "border-charcoal/15"
                }`}
              >
                {state === "done" && <Check className="size-3.5" strokeWidth={2} />}
                {state === "current" && <span className="size-1.5 rounded-full bg-saffron" />}
              </span>
              <span className="sr-only">{state === "done" ? "completed" : state === "current" ? "current step" : "not started"}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
