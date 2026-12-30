import type { BookingAuth, BookingSummary } from "../../lib/booking/api";
import { Reschedule } from "./Reschedule";
import { inr } from "../../data/pricing";
import { bookingStatusLabel, paymentStatusLabel } from "./status";

/** Booking facts, used on the confirmation and track-booking pages; with `auth`, the customer can also reschedule. */
export function BookingDetails({ booking, auth, onChange }: { booking: BookingSummary; auth?: BookingAuth; onChange?: (b: BookingSummary) => void }) {
  const paid = booking.paymentStatus === "PAID";
  const rows: [string, React.ReactNode][] = [
    ["Booking reference", <span className="font-mono tracking-wider text-burgundy">{booking.reference}</span>],
    ["Name", booking.fullName],
    ["Consultation category", booking.category],
    ["Service", booking.service],
    [paid ? "Amount paid" : "Amount", booking.amount ? <span className="font-mono">{inr(booking.amount.amountInr)}</span> : <span className="text-ink-soft">On request — quote to follow</span>],
    [
      "Payment status",
      <span className={`inline-flex items-center gap-2 ${paid ? "text-burgundy" : "text-ink-soft"}`}>
        <span aria-hidden className={`size-2 rounded-full ${paid ? "bg-saffron" : booking.paymentStatus === "FAILED" ? "bg-error" : "bg-ink-faint"}`} />
        {paymentStatusLabel[booking.paymentStatus]}
      </span>,
    ],
    ["Booking status", bookingStatusLabel[booking.bookingStatus]],
    ["Appointment", booking.appointment ? "Scheduled" : booking.bookingStatus === "SCHEDULED" ? "Scheduled — see our message" : "Not yet scheduled"],
  ];
  if (booking.documents.length) rows.push([booking.documentLabel ?? "Floor plan", booking.documents.map((d) => d.filename).join(", ")]);
  return (
    <>
      <dl className="border-t border-charcoal/15">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 border-b border-charcoal/15 py-4 sm:grid-cols-[13rem_1fr] sm:gap-6">
            <dt className="t-label pt-1 text-ink-muted">{k}</dt>
            <dd className="min-w-0 break-words text-[1.05rem]">{v}</dd>
          </div>
        ))}
      </dl>
      {booking.appointment && auth && onChange && <Reschedule booking={booking} auth={auth} onChange={onChange} />}
    </>
  );
}
