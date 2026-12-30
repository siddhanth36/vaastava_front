import { useState, type FormEvent } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { api, type BookingSummary } from "../../lib/booking/api";

const REF_RE = /^VST-[0-9A-Z]{4}-[0-9A-Z]{4}$/;

/** Reference + email or mobile number — the only way to see a booking without the booking tab's token. */
export function BookingLookupForm({ initialReference = "", onFound }: { initialReference?: string; onFound: (b: BookingSummary, contact: { email?: string; phone?: string }) => void }) {
  const [reference, setReference] = useState(initialReference);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const ref = reference.trim().toUpperCase();
    if (!REF_RE.test(ref)) return setError("Enter your booking reference, e.g. VST-7K3M-Q9XP.");
    const value = email.trim();
    const contact = value.includes("@") ? { email: value } : { phone: value };
    if (contact.email ? !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) : value.replace(/\D/g, "").length < 10) return setError("Enter the email address or mobile number you booked with.");
    setBusy(true);
    setError(null);
    try {
      onFound(await api.lookup(ref, contact), contact);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form noValidate onSubmit={submit} className="grid max-w-[36rem] gap-8">
      <div>
        <label htmlFor="t-ref" className="t-label text-ink-muted">
          Booking reference
        </label>
        <input id="t-ref" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="VST-XXXX-XXXX" autoComplete="off" spellCheck={false} className="field font-mono uppercase tracking-wider" />
      </div>
      <div>
        <label htmlFor="t-email" className="t-label text-ink-muted">
          Email address or mobile number
        </label>
        <input id="t-email" type="text" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
      </div>
      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
      <div>
        <button type="submit" className="btn btn-solid" disabled={busy}>
          <span>{busy ? "Looking up…" : "View booking"}</span>
          {busy ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <ArrowRight aria-hidden className="btn-icon size-4" strokeWidth={1.5} />}
        </button>
      </div>
    </form>
  );
}
