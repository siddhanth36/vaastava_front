import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Page } from "../components/layout/Page";
import { BookingDetails } from "../components/booking/BookingDetails";
import { BookingLookupForm } from "../components/booking/BookingLookupForm";
import { ButtonLink } from "../components/ui/Button";
import { Lotus } from "../components/ui/Lotus";
import { api, bookingToken, type BookingAuth, type BookingSummary } from "../lib/booking/api";
import { site } from "../data/site";
import { InternationalPay } from "../lib/booking/checkout";

const POLL_MS = 3000;
const POLL_MAX = 12;

/** Shown after checkout. Reads the booking with this tab's access token; other devices use reference + email. */
export default function BookingConfirmation() {
  const { reference = "" } = useParams();
  const ref = reference.toUpperCase();
  const [booking, setBooking] = useState<BookingSummary | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "lookup">("loading");
  const [auth, setAuth] = useState<BookingAuth>({ token: bookingToken.get(ref) ?? undefined });
  // Back from Stripe Checkout: ?stripe_session=cs_… (asked to Stripe on the server, never trusted) or ?stripe=cancelled.
  const [search] = useSearchParams();
  const stripeSession = search.get("stripe_session");
  const stripeCancelled = search.get("stripe") === "cancelled";

  useEffect(() => {
    const token = bookingToken.get(ref);
    if (!token) {
      setState("lookup");
      return;
    }
    let live = true;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    let verified = !stripeSession;
    const load = async () => {
      try {
        if (!verified) {
          verified = true;
          await api.stripeVerify(ref, stripeSession!, token).catch(() => undefined); // the webhook settles it otherwise
        }
        const b = await api.getBooking(ref, token);
        if (!live) return;
        setBooking(b);
        setState("ready");
        // The webhook may land a few seconds after checkout closes.
        const enquiry = b.bookingStatus === "QUOTE_REQUESTED" || b.bookingStatus === "QUOTE_SENT";
        if (!enquiry && !stripeCancelled && b.paymentStatus !== "PAID" && b.paymentStatus !== "FAILED" && ++tries < POLL_MAX) timer = setTimeout(load, POLL_MS);
      } catch {
        if (live) setState("lookup");
      }
    };
    void load();
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [ref, stripeSession, stripeCancelled]);

  const paid = booking?.paymentStatus === "PAID";
  // On-request consultations: the request is received; a quote follows before any payment.
  const enquiry = booking?.bookingStatus === "QUOTE_REQUESTED" || booking?.bookingStatus === "QUOTE_SENT";
  const docWord = booking?.documentLabel ? "document" : "floor plan";

  return (
    <Page title="Booking confirmation" description="Your Vaastava consultation booking." path="/book/confirmation">
      <meta name="robots" content="noindex" />
      <section className="grain relative overflow-hidden bg-ivory pb-[var(--section-y)] pt-[calc(var(--nav-h)+clamp(3rem,9vh,6rem))]">
        <Lotus draw={false} className="pointer-events-none absolute -right-24 top-28 w-[min(70vw,560px)] text-saffron opacity-25" />
        <div className="shell relative grid gap-14 lg:grid-cols-12">
          {state === "loading" && (
            <p className="flex items-center gap-3 text-ink-muted lg:col-span-8" role="status">
              <Loader2 aria-hidden className="size-5 animate-spin" /> Loading your booking…
            </p>
          )}

          {state === "lookup" && (
            <div className="lg:col-span-7">
              <p className="t-label text-bronze-ink">Booking {ref}</p>
              <h1 className="t-h2 mt-6">View your booking</h1>
              <p className="t-lead mt-6 max-w-[34rem] text-ink-muted">Enter the email address or mobile number you booked with to see this booking.</p>
              <div className="mt-10">
                <BookingLookupForm initialReference={ref} onFound={(b, contact) => (setBooking(b), setAuth({ contact }), setState("ready"))} />
              </div>
            </div>
          )}

          {state === "ready" && booking && (
            <>
              <div className="lg:col-span-7">
                <p className="t-label text-bronze-ink">
                  {enquiry ? "Request received" : paid ? "Payment successful" : booking.paymentStatus === "FAILED" ? "Payment not completed" : "Confirming payment"}
                </p>
                <h1 className="t-display mt-6">
                  {paid || enquiry ? (
                    <>
                      Thank you, <em className="text-terracotta">{booking.fullName.split(" ")[0]}.</em>
                    </>
                  ) : booking.paymentStatus === "FAILED" ? (
                    <>Payment not completed.</>
                  ) : (
                    <>Almost there.</>
                  )}
                </h1>

                {enquiry ? (
                  <div className="mt-8 max-w-[36rem] space-y-4 text-[1.1rem] leading-relaxed">
                    <p>Your consultation request has been successfully received.</p>
                    <p>The fee for this consultation is quoted individually. Our team will review your request and email you a quote — nothing is payable until you accept it.</p>
                  </div>
                ) : paid ? (
                  <div className="mt-8 max-w-[36rem] space-y-4 text-[1.1rem] leading-relaxed">
                    <p>Your consultation request has been successfully received.</p>
                    <p>Our Vaastava team will review your booking and contact you with the appointment date and time.</p>
                  </div>
                ) : stripeCancelled ? (
                  <div className="mt-8 max-w-[36rem]">
                    <p className="t-lead text-ink-muted">Payment cancelled — nothing has been charged. Your booking is saved, so you can pay whenever you’re ready.</p>
                    {auth.token && <InternationalPay reference={ref} token={auth.token} />}
                  </div>
                ) : booking.paymentStatus === "FAILED" ? (
                  <p className="t-lead mt-8 max-w-[34rem] text-ink-muted">
                    Your payment did not go through, so this consultation is not yet booked. You can start again, or call us with your reference.
                  </p>
                ) : (
                  <p className="t-lead mt-8 flex max-w-[34rem] gap-3 text-ink-muted" role="status">
                    <Loader2 aria-hidden className="mt-1.5 size-5 shrink-0 animate-spin" />
                    We’re confirming your payment with {stripeSession ? "Stripe" : "Razorpay"}. This usually takes a few seconds — please keep this page open.
                  </p>
                )}

                <div className="mt-12">
                  <BookingDetails booking={booking} auth={auth} onChange={setBooking} />
                </div>
              </div>

              <aside className="lg:col-span-4 lg:col-start-9 lg:pt-24">
                <div className="border border-saffron/50 bg-butter/50 p-7">
                  <p className="t-label text-terracotta-ink">What happens next</p>
                  <ol className="mt-5 space-y-4 text-[0.95rem]">
                    <li>
                      <strong className="font-semibold">Your appointment is not scheduled yet.</strong> It is fixed only when our team assigns a date and time.
                    </li>
                    {enquiry && <li>We review your request and send you a quote by email. You can accept it and pay securely online.</li>}
                    <li>We review your details{booking.documents.length ? ` and ${docWord}` : ""} and contact you by phone or email.</li>
                    {booking.paymentStatus !== "FAILED" && (
                      <li className="border-l-2 border-terracotta pl-4">
                        <strong className="font-semibold">Your appointment confirmation and client portal login details will be sent to your registered email address.</strong>{" "}
                        Please check your inbox after our team confirms your appointment date and time. If you cannot find the email, check your spam folder.
                      </li>
                    )}
                    <li>
                      Keep your reference <span className="font-mono text-burgundy">{booking.reference}</span> for any questions.
                    </li>
                  </ol>
                  <a href={site.phoneHref} className="t-h4 mt-7 block hover:text-burgundy">
                    {site.phone}
                  </a>
                  <a href={`mailto:${site.email}`} className="link-u mt-1 inline-block text-sm">
                    {site.email}
                  </a>
                </div>
                <div className="mt-8 flex flex-wrap gap-3">
                  {booking.paymentStatus === "FAILED" ? <ButtonLink to="/book">Start a new booking</ButtonLink> : <ButtonLink to="/" variant="ghost">Back to home</ButtonLink>}
                </div>
              </aside>
            </>
          )}
        </div>
      </section>
    </Page>
  );
}
