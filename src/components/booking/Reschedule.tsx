import { useState } from "react";
import { Loader2 } from "lucide-react";
import { api, type BookingAuth, type BookingSummary } from "../../lib/booking/api";

const IST = "Asia/Kolkata";
const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { timeZone: IST, weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
/** First date that can still be ≥ 24 h away (tomorrow in IST), as yyyy-mm-dd. */
const minDate = () => new Date(Date.now() + 86400_000).toLocaleDateString("en-CA", { timeZone: IST });
const label = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number) as [number, number];
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

export type ReschedulePolicy = { allowed: boolean; remaining: number; reason: string | null; noticeHours?: number; limit?: number };

/** From a booking page (signed link, booking token or reference + contact). */
export function Reschedule({ booking, auth, onChange }: { booking: BookingSummary; auth: BookingAuth; onChange: (b: BookingSummary) => void }) {
  const a = booking.appointment!;
  return (
    <ReschedulePanel
      startsAt={a.startsAt}
      consultant={a.consultant}
      policy={a.reschedule}
      loadSlots={async (d) => (await api.rescheduleSlots(booking.reference, auth, d)).slots}
      move={async (startsAt) => onChange(await api.reschedule(booking.reference, auth, startsAt))}
    />
  );
}

/**
 * Customer self-service rescheduling. The rules (at most 2 moves, at least 24 h before the appointment) are enforced by
 * the server; this only shows them and offers the free slots it returns. Used by booking pages and the client dashboard.
 */
export function ReschedulePanel({
  startsAt,
  consultant,
  policy: r,
  loadSlots,
  move,
}: {
  startsAt: string;
  consultant?: string | null;
  policy: ReschedulePolicy;
  loadSlots: (date: string) => Promise<string[]>;
  move: (startsAt: string) => Promise<void>;
}) {
  const noticeHours = r.noticeHours ?? 24;
  const limit = r.limit ?? 2;
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<string[] | null>(null);
  const [time, setTime] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const pick = async (d: string) => {
    setDate(d);
    setTime("");
    setSlots(null);
    setError(null);
    if (!d) return;
    setBusy(true);
    try {
      setSlots(await loadSlots(d));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await move(`${date}T${time}:00+05:30`);
      setOpen(false);
      setDone(true);
    } catch (e) {
      setError((e as Error).message);
      if (date) void pick(date);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-10 border-t border-charcoal/15 pt-8">
      <p className="t-label text-ink-muted">Your appointment</p>
      <p className="mt-3 text-[1.15rem]">{when(startsAt)} (IST){consultant ? ` with ${consultant}` : ""}</p>
      {done && <p role="status" className="t-small mt-3 text-burgundy">Your appointment has been moved. We have sent you the new details.</p>}
      <p className="t-small mt-4 max-w-[34rem] text-ink-muted">
        {r.allowed
          ? `You can reschedule online ${r.remaining === 1 ? "one more time" : `${r.remaining} more times`}, up to ${noticeHours} hours before your appointment.`
          : r.reason}
      </p>
      {r.allowed && !open && (
        <button type="button" className="btn btn-solid mt-6" onClick={() => setOpen(true)}>
          <span>Choose a new time</span>
        </button>
      )}
      {r.allowed && open && (
        <div className="mt-6 grid max-w-[36rem] gap-6">
          <div>
            <label htmlFor="rs-date" className="t-label text-ink-muted">New date</label>
            <input id="rs-date" type="date" min={minDate()} value={date} onChange={(e) => void pick(e.target.value)} className="field" />
          </div>
          {busy && !slots && <Loader2 aria-label="Loading times" className="size-5 animate-spin text-ink-muted" />}
          {slots && (slots.length === 0 ? (
            <p className="t-small text-ink-muted">No times are free that day. Please choose another date.</p>
          ) : (
            <fieldset>
              <legend className="t-label text-ink-muted">Available times (IST)</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {slots.map((s) => (
                  <button key={s} type="button" aria-pressed={time === s} onClick={() => setTime(s)} className={`rounded-full border px-4 py-2 text-sm transition-colors ${time === s ? "border-burgundy bg-burgundy text-ivory" : "border-charcoal/25 hover:border-burgundy"}`}>
                    {label(s)}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
          {error && <p role="alert" className="text-sm text-error">{error}</p>}
          <div className="flex flex-wrap items-center gap-6">
            <button type="button" className="btn btn-solid" disabled={!time || busy} onClick={confirm}>
              <span>{busy && time ? "Moving…" : "Confirm new time"}</span>
            </button>
            <button type="button" className="t-label link-u text-ink-muted" onClick={() => (setOpen(false), setError(null))}>Cancel</button>
          </div>
          <p className="t-small text-ink-muted">This uses one of your {limit} online changes.</p>
        </div>
      )}
    </div>
  );
}
