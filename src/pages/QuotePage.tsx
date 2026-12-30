import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Loader2, Lock } from "lucide-react";
import { Page } from "../components/layout/Page";
import { BookingDetails } from "../components/booking/BookingDetails";
import { ButtonLink } from "../components/ui/Button";
import { Lotus } from "../components/ui/Lotus";
import { api, ApiError, bookingToken, type BookingSummary } from "../lib/booking/api";
import { InternationalPay, useCheckout, type Notice } from "../lib/booking/checkout";
import { inr } from "../data/pricing";
import { site } from "../data/site";

/**
 * /book/quote/:reference?t=<token> — the link in the quote email. The token only opens this one booking; accepting the
 * quote leads into the same Razorpay checkout as every other booking, for the quoted amount set by the team.
 */
export default function QuotePage() {
  const { reference = "" } = useParams();
  const [search, setSearch] = useSearchParams();
  const ref = reference.toUpperCase();
  const [token, setToken] = useState<string | undefined>(() => search.get("t") ?? bookingToken.get(ref));
  const [booking, setBooking] = useState<BookingSummary | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "invalid">("loading");
  const [notice, setNotice] = useState<Notice>(null);
  const [working, setWorking] = useState(false);
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");
  const { pay, busy } = useCheckout(setNotice);

  useEffect(() => {
    // Keep the token for this tab (confirmation page) and drop it from the address bar.
    const t = search.get("t");
    if (t) {
      bookingToken.set(ref, t);
      setToken(t);
      setSearch({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!token) {
      setState("invalid");
      return;
    }
    api.getBooking(ref, token).then(
      (b) => (setBooking(b), setState("ready")),
      () => setState("invalid"),
    );
  }, [ref, token]);

  const acceptAndPay = async () => {
    if (!booking || !token) return;
    setWorking(true);
    setNotice(null);
    try {
      if (!booking.quote?.acceptedAt) setBooking(await api.acceptQuote(ref, token));
      await pay(ref, token);
    } catch (e) {
      setNotice({ tone: "error", text: (e as ApiError).message });
    } finally {
      setWorking(false);
    }
  };

  const decline = async () => {
    if (!token) return;
    setWorking(true);
    try {
      setBooking(await api.declineQuote(ref, token, reason.trim() || undefined));
      setDeclining(false);
    } catch (e) {
      setNotice({ tone: "error", text: (e as ApiError).message });
    } finally {
      setWorking(false);
    }
  };

  const open = booking?.bookingStatus === "QUOTE_SENT" || booking?.bookingStatus === "PENDING_PAYMENT" || booking?.bookingStatus === "PAYMENT_FAILED";
  const paid = booking?.paymentStatus === "PAID";

  return (
    <Page title="Your quote" description="Your Vaastava consultation quote." path="/book/quote">
      <meta name="robots" content="noindex" />
      <section className="grain relative overflow-hidden bg-ivory pb-[var(--section-y)] pt-[calc(var(--nav-h)+clamp(3rem,9vh,6rem))]">
        <Lotus draw={false} className="pointer-events-none absolute -right-24 top-28 w-[min(70vw,560px)] text-saffron opacity-25" />
        <div className="shell relative grid gap-14 lg:grid-cols-12">
          {state === "loading" && (
            <p className="flex items-center gap-3 text-ink-muted lg:col-span-8" role="status">
              <Loader2 aria-hidden className="size-5 animate-spin" /> Loading your quote…
            </p>
          )}

          {state === "invalid" && (
            <div className="lg:col-span-7">
              <p className="t-label text-bronze-ink">Quote {ref}</p>
              <h1 className="t-h2 mt-6">This link is no longer valid.</h1>
              <p className="t-lead mt-6 max-w-[34rem] text-ink-muted">
                The quote may have been updated — please use the most recent email from Vaastava, or call{" "}
                <a className="link-u text-burgundy" href={site.phoneHref}>
                  {site.phone}
                </a>{" "}
                with your reference.
              </p>
            </div>
          )}

          {state === "ready" && booking && (
            <>
              <div className="lg:col-span-7">
                <p className="t-label text-bronze-ink">{booking.category} · {booking.service}</p>
                <h1 className="t-display mt-6">
                  {paid ? (
                    <>
                      Thank you, <em className="text-terracotta">{booking.fullName.split(" ")[0]}.</em>
                    </>
                  ) : booking.bookingStatus === "CANCELLED" ? (
                    <>Quote declined.</>
                  ) : (
                    <>
                      Your <em className="text-terracotta">quote.</em>
                    </>
                  )}
                </h1>

                {notice && (
                  <div
                    role={notice.tone === "error" ? "alert" : "status"}
                    className={`mt-8 max-w-[40rem] border-l-2 px-5 py-4 text-[0.95rem] ${notice.tone === "error" ? "border-error bg-error/5 text-error" : "border-saffron bg-butter/60 text-ink"}`}
                  >
                    {notice.text}
                  </div>
                )}

                {open && booking.amount && (
                  <div className="mt-10 border-y border-charcoal/15 py-8">
                    <p className="t-label text-ink-muted">Quoted consultation fee</p>
                    <p className="mt-3 font-serif text-[3rem] leading-none text-burgundy">{inr(booking.amount.amountInr)}</p>
                    {booking.quote?.message && <p className="mt-6 max-w-[36rem] whitespace-pre-wrap text-[1.05rem] leading-relaxed">{booking.quote.message}</p>}
                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      <button type="button" className="btn btn-bronze min-h-14 px-8" onClick={acceptAndPay} disabled={busy || working}>
                        {busy || working ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Lock aria-hidden className="size-4" strokeWidth={1.6} />}
                        <span>{busy ? "Opening secure payment…" : `Accept and pay ${inr(booking.amount.amountInr)}`}</span>
                      </button>
                      {booking.bookingStatus === "QUOTE_SENT" && !declining && (
                        <button type="button" className="t-label text-ink-muted transition-colors hover:text-burgundy" onClick={() => setDeclining(true)} disabled={busy || working}>
                          Decline quote
                        </button>
                      )}
                    </div>
                    {declining && (
                      <div className="mt-8 max-w-[34rem]">
                        <label htmlFor="q-reason" className="t-label text-ink-muted">
                          Reason (optional)
                        </label>
                        <textarea id="q-reason" rows={3} maxLength={500} className="field resize-y" value={reason} onChange={(e) => setReason(e.target.value)} />
                        <div className="mt-4 flex gap-3">
                          <button type="button" className="btn btn-ghost" onClick={decline} disabled={working}>
                            <span>Confirm decline</span>
                          </button>
                          <button type="button" className="t-label text-ink-muted" onClick={() => setDeclining(false)}>
                            Keep the quote
                          </button>
                        </div>
                      </div>
                    )}
                    <p className="t-small mt-6 max-w-[34rem] text-ink-muted">
                      Payments are processed by Razorpay (UPI, cards, net banking, wallets). After payment, our team contacts you to fix the appointment.
                    </p>
                    {token && (
                      <InternationalPay
                        reference={ref}
                        token={token}
                        disabled={busy || working}
                        prepare={async () => booking.quote?.acceptedAt || setBooking(await api.acceptQuote(ref, token))}
                      />
                    )}
                  </div>
                )}

                {booking.bookingStatus === "QUOTE_REQUESTED" && (
                  <p className="t-lead mt-8 max-w-[34rem] text-ink-muted">Our team is preparing your quote. You will receive it by email.</p>
                )}
                {paid && <p className="t-lead mt-8 max-w-[34rem]">Your payment has been received. Our team will contact you with the appointment date and time.</p>}

                <div className="mt-12">
                  <BookingDetails booking={booking} />
                </div>
              </div>
              <aside className="lg:col-span-4 lg:col-start-9 lg:pt-24">
                <div className="border border-saffron/50 bg-butter/50 p-7">
                  <p className="t-label text-terracotta-ink">Questions about this quote?</p>
                  <a href={site.phoneHref} className="t-h4 mt-5 block hover:text-burgundy">
                    {site.phone}
                  </a>
                  <a href={`mailto:${site.email}`} className="link-u mt-1 inline-block text-sm">
                    {site.email}
                  </a>
                  <p className="t-small mt-5 text-ink-muted">
                    Reference <span className="font-mono text-burgundy">{booking.reference}</span>
                  </p>
                </div>
                <div className="mt-8">
                  <ButtonLink to="/general-consultation" variant="ghost">
                    General consultations
                  </ButtonLink>
                </div>
              </aside>
            </>
          )}
        </div>
      </section>
    </Page>
  );
}
