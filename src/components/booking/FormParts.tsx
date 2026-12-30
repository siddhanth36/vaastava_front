import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

/** Shared pieces of the booking flows (Vastu /book/:category and General Consultation), so both look identical. */

export function StepHeading({ index, title }: { index: number; title: string }) {
  return (
    <div>
      <p className="t-label flex items-center gap-3 text-bronze-ink">
        <span aria-hidden className="inline-block h-px w-8 bg-current" />
        Step {String(index + 1).padStart(2, "0")}
      </p>
      <h2 className="t-h3 mt-4" tabIndex={-1}>
        {title}
      </h2>
    </div>
  );
}

export function StepNav({ onBack, backDisabled, children }: { onBack: () => void; backDisabled?: boolean; children: ReactNode }) {
  return (
    <div className="mt-12 flex flex-wrap-reverse items-center justify-between gap-4 border-t border-charcoal/15 pt-8">
      <button type="button" onClick={onBack} disabled={backDisabled} className="t-label flex items-center gap-2 text-ink-muted transition-colors hover:text-burgundy disabled:opacity-40">
        <ArrowLeft aria-hidden className="size-4" strokeWidth={1.5} /> Back
      </button>
      {children}
    </div>
  );
}

export function Field({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  type = "text",
  required = true,
  ...rest
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  hint?: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  inputMode?: "tel" | "email" | "text" | "decimal";
  placeholder?: string;
  maxLength?: number;
  max?: string;
}) {
  return (
    <div>
      <label htmlFor={`b-${id}`} className="t-label text-ink-muted">
        {label} {required ? <span aria-hidden className="text-bronze-ink">*</span> : <span className="normal-case tracking-normal text-ink-faint">(optional)</span>}
      </label>
      <input
        id={`b-${id}`}
        name={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `b-${id}-err` : hint ? `b-${id}-hint` : undefined}
        required={required}
        className="field"
        {...rest}
      />
      {error ? (
        <p id={`b-${id}-err`} className="mt-2 text-sm text-error">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`b-${id}-hint`} className="t-small mt-2 text-ink-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
