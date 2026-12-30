import { useCallback, useEffect, useState, type ReactNode } from "react";
import { CalendarClock, CreditCard, FileText, Loader2, LogOut, Repeat, Sparkles } from "lucide-react";
import { Page } from "../components/layout/Page";
import { PageHero } from "../components/layout/PageHero";
import { useApp } from "../components/layout/AppContext";
import { TLink } from "../components/ui/TLink";
import { ReschedulePanel } from "../components/booking/Reschedule";
import { loadRazorpay, type RazorpayFailure, type RazorpaySuccess } from "../lib/booking/razorpay";
import { ApiError } from "../lib/booking/api";
import { fmtDate, fmtTime, portal, rupees, type Appointment, type Awaiting, type Dashboard, type FollowUp, type Payment, type Transcript } from "../lib/portal/api";

const TABS = [
  ["overview", "Overview"],
  ["appointments", "Appointments"],
  ["follow-ups", "Follow-ups"],
  ["payments", "Payments"],
  ["transcripts", "Transcripts"],
] as const;
type Tab = (typeof TABS)[number][0];

const APPT_STATUS: Record<string, string> = { PENDING: "Being confirmed", CONFIRMED: "Confirmed", COMPLETED: "Completed", CANCELLED: "Cancelled" };
const FU_STATUS: Record<string, string> = { PENDING: "To be scheduled", SCHEDULED: "Scheduled", REMINDER_SENT: "Scheduled", RESCHEDULED: "Rescheduled", COMPLETED: "Completed", CANCELLED: "Cancelled", OVERDUE: "Awaiting update" };
const PAY_STATUS: Record<string, string> = { PAID: "Paid", REFUNDED: "Refunded", PENDING: "Being confirmed", FAILED: "Failed", UNPAID: "Payment due", NOT_REQUIRED: "No payment needed" };

function Chip({ children, tone = "muted" }: { children: ReactNode; tone?: "gold" | "muted" | "good" | "warn" | "light" }) {
  const t = {
    gold: "border-saffron/60 text-bronze-ink bg-gold/20",
    muted: "border-charcoal/20 text-ink-soft",
    good: "border-forest/30 text-forest bg-forest/5",
    warn: "border-terracotta/40 text-terracotta-ink bg-terracotta/5",
    light: "border-gold/50 text-gold",
  }[tone];
  return <span className={`inline-flex items-center rounded-full border px-3 py-1 text-[0.72rem] font-semibold uppercase tracking-[0.08em] ${t}`}>{children}</span>;
}
const Empty = ({ children }: { children: ReactNode }) => <p className="rounded-[6px] border border-dashed border-charcoal/20 p-8 text-ink-muted">{children}</p>;
const Row = ({ k, v }: { k: string; v: ReactNode }) => (
  <div className="flex justify-between gap-6 border-t border-current/10 py-2.5 first:border-t-0">
    <dt className="opacity-70">{k}</dt>
    <dd className="text-right">{v}</dd>
  </div>
);

/** /client/dashboard — the signed-in client's own records (every query is scoped to the session on the server). */
export default function ClientDashboard() {
  const { go, lockScroll } = useApp();
  const [tab, setTab] = useState<Tab>(() => (TABS.some(([k]) => `#${k}` === location.hash) ? (location.hash.slice(1) as Tab) : "overview"));
  const [dash, setDash] = useState<Dashboard | null>(null);
  const [appts, setAppts] = useState<{ appointments: Appointment[]; awaitingScheduling: Awaiting[] } | null>(null);
  const [fus, setFus] = useState<{ followUps: FollowUp[]; payments: boolean } | null>(null);
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [transcripts, setTranscripts] = useState<Transcript[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState<string | null>(null);
  const [payMsg, setPayMsg] = useState<{ tone: "ok" | "info" | "error"; text: string } | null>(null);

  const handle = useCallback(
    (e: unknown) => {
      if (e instanceof ApiError && e.status === 401) return go("/login");
      if (e instanceof ApiError && e.code === "PASSWORD_CHANGE_REQUIRED") return go("/client/change-password");
      setError((e as Error).message);
    },
    [go],
  );
  const reload = useCallback(async () => {
    try {
      const [d, a, f, p, t] = await Promise.all([portal.dashboard(), portal.appointments(), portal.followUps(), portal.payments(), portal.transcripts()]);
      setDash(d);
      setAppts(a);
      setFus(f);
      setPayments(p);
      setTranscripts(t);
    } catch (e) {
      handle(e);
    }
  }, [handle]);
  useEffect(() => {
    void reload();
  }, [reload]);

  const choose = (t: Tab) => {
    setTab(t);
    history.replaceState(null, "", `#${t}`);
  };
  const logout = async () => {
    await portal.logout().catch(() => {});
    go("/login");
  };

  /** Razorpay checkout for an admin-priced follow-up. The amount comes from the server's order, never from this page. */
  const pay = async (f: FollowUp) => {
    setPaying(f.id);
    setPayMsg(null);
    try {
      const order = await portal.payFollowUp(f.id);
      const Razorpay = await loadRazorpay();
      let failure: RazorpayFailure["error"] | null = null;
      let succeeded = false;
      const rzp = new Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: "Vaastava",
        description: order.description,
        prefill: order.prefill,
        theme: { color: "#a9824d" },
        handler: async (resp: RazorpaySuccess) => {
          succeeded = true;
          lockScroll(false);
          try {
            const v = await portal.verifyFollowUp(f.id, resp);
            setPayMsg(v.result === "paid" || v.result === "already_paid" ? { tone: "ok", text: "Payment received — thank you. A confirmation is on its way." } : { tone: "info", text: "Your payment is being confirmed by the bank. This page will show it shortly." });
          } catch (e) {
            setPayMsg({ tone: "error", text: (e as Error).message });
          } finally {
            setPaying(null);
            await reload();
          }
        },
        modal: {
          confirm_close: true,
          ondismiss: () => {
            lockScroll(false);
            if (succeeded) return;
            setPaying(null);
            setPayMsg(failure ? { tone: "error", text: `Payment was not completed${failure.description ? ` — ${failure.description}` : ""}. You can try again.` } : { tone: "info", text: "Payment cancelled. Nothing has been charged." });
          },
        },
      });
      rzp.on("payment.failed", (r) => {
        failure = r.error;
      });
      lockScroll(true);
      rzp.open();
    } catch (e) {
      lockScroll(false);
      setPaying(null);
      setPayMsg({ tone: "error", text: (e as Error).message });
    }
  };

  const first = dash?.name.split(/\s+/)[0];
  const loading = !dash && !error;

  const payButton = (f: FollowUp) =>
    f.payment_status === "UNPAID" && f.amount_paise && !["CANCELLED", "COMPLETED"].includes(f.status) ? (
      <button type="button" className="btn btn-bronze" disabled={paying !== null || fus?.payments === false} onClick={() => void pay(f)}>
        <span>{paying === f.id ? "Opening payment…" : `Pay for follow-up · ${rupees(f.amount_paise)}`}</span>
        {paying === f.id && <Loader2 aria-hidden className="size-4 animate-spin" />}
      </button>
    ) : null;

  const followUpCard = (f: FollowUp, dark = false) => (
    <article key={f.id} className={`rounded-[6px] border p-6 sm:p-8 ${dark ? "border-gold/30 bg-burgundy text-ivory" : "border-charcoal/15 bg-ivory"}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className={`t-label ${dark ? "text-gold" : "text-bronze-ink"}`}>Follow-up · {f.type_label}</p>
        <Chip tone={dark ? "light" : f.status === "CANCELLED" ? "muted" : "gold"}>{FU_STATUS[f.status] ?? f.status}</Chip>
      </div>
      <p className="mt-4 font-serif text-[1.6rem] leading-tight">{fmtDate(f.due_at)}</p>
      <p className="mt-1 opacity-80">{fmtTime(f.due_at)} (IST) · {f.duration_minutes} min</p>
      <dl className="mt-6 text-sm">
        {f.service_name && <Row k="For" v={f.service_name} />}
        {f.booking_reference && <Row k="Booking" v={<span className="font-mono">{f.booking_reference}</span>} />}
        <Row k="Fee" v={f.amount_paise ? rupees(f.amount_paise) : "No payment needed"} />
        <Row k="Payment" v={f.paid_at ? `Paid on ${fmtDate(f.paid_at)}` : (PAY_STATUS[f.payment_status] ?? f.payment_status)} />
      </dl>
      {f.customer_message && <p className="t-small mt-4 opacity-80">{f.customer_message}</p>}
      {payButton(f) && (
        <div className="mt-6">
          {payButton(f)}
          {fus?.payments === false && <p className="t-small mt-3 opacity-80">Online payment is not available right now. Please contact us to pay for this follow-up.</p>}
        </div>
      )}
    </article>
  );

  return (
    <Page title="Your dashboard" description="Your Vaastava consultations, follow-ups, payments and transcripts." path="/client/dashboard">
      <meta name="robots" content="noindex, nofollow" />
      <PageHero
        label="Client dashboard"
        // The title is split into words by the reveal animation, so it must not change after mount (data loads later).
        title={
          <>
            Your <em className="text-terracotta">dashboard.</em>
          </>
        }
        intro={`${first ? `Namaste, ${first}. ` : ""}Everything about your consultations with Vaastava, kept private to you.`}
        aside={
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <TLink to="/client/change-password" className="t-label link-u text-ink-muted">
              Change password
            </TLink>
            <button type="button" onClick={() => void logout()} className="t-label link-u inline-flex items-center gap-2 text-ink-muted">
              <LogOut aria-hidden className="size-3.5" /> Sign out
            </button>
          </div>
        }
      />

      <section className="section-y bg-ivory pt-8">
        <div className="shell">
          <div role="tablist" aria-label="Dashboard sections" className="-mx-[var(--gutter)] flex gap-2 overflow-x-auto border-b border-charcoal/15 px-[var(--gutter)] pb-px">
            {TABS.map(([k, label]) => (
              <button
                key={k}
                role="tab"
                id={`tab-${k}`}
                aria-selected={tab === k}
                aria-controls={`panel-${k}`}
                onClick={() => choose(k)}
                className={`-mb-px whitespace-nowrap border-b-2 px-4 py-3 font-serif text-[0.95rem] tracking-[0.02em] transition-colors ${tab === k ? "border-saffron text-burgundy" : "border-transparent text-ink-muted hover:text-ink"}`}
              >
                {label}
                {k === "follow-ups" && dash && dash.outstanding.length > 0 && <span className="ml-2 inline-block size-2 rounded-full bg-saffron align-middle" aria-label="payment due" />}
              </button>
            ))}
          </div>

          {payMsg && (
            <p role={payMsg.tone === "error" ? "alert" : "status"} className={`mt-6 rounded-[6px] border p-4 text-sm ${payMsg.tone === "error" ? "border-error/40 text-error" : "border-saffron/50 bg-gold/15 text-burgundy"}`}>
              {payMsg.text}
            </p>
          )}
          {error && <p role="alert" className="mt-8 text-error">{error}</p>}
          {loading && <Loader2 aria-label="Loading your dashboard" className="mt-12 size-6 animate-spin text-ink-muted" />}

          {dash && tab === "overview" && (
            <div role="tabpanel" id="panel-overview" aria-labelledby="tab-overview" className="mt-10 grid gap-6 lg:grid-cols-2">
              <article className="relative overflow-hidden rounded-[6px] border border-gold/30 bg-burgundy p-6 text-ivory sm:p-8">
                <span aria-hidden className="absolute inset-x-[12%] top-0 h-px bg-[linear-gradient(90deg,transparent,#ffd58a,transparent)]" />
                <p className="t-label flex items-center gap-2 text-gold">
                  <CalendarClock aria-hidden className="size-4" /> Your next consultation
                </p>
                {dash.upcoming ? (
                  <>
                    <p className="mt-5 font-serif text-[clamp(1.7rem,3vw,2.3rem)] leading-tight">{fmtDate(dash.upcoming.starts_at)}</p>
                    <p className="mt-1 text-ivory/80">{fmtTime(dash.upcoming.starts_at)} (IST) · with {dash.upcoming.consultant_name}</p>
                    <dl className="mt-6 text-sm">
                      <Row k="Consultation" v={dash.upcoming.service_name ?? "Consultation"} />
                      <Row k="Booking reference" v={<span className="font-mono">{dash.upcoming.booking_reference ?? dash.upcoming.reference}</span>} />
                      <Row k="Status" v={APPT_STATUS[dash.upcoming.status]} />
                      {dash.upcoming.booking_payment_status && <Row k="Payment" v={PAY_STATUS[dash.upcoming.booking_payment_status] ?? dash.upcoming.booking_payment_status} />}
                    </dl>
                    {dash.upcoming.reschedule.allowed && (
                      <button type="button" className="t-label link-u mt-6 text-gold" onClick={() => choose("appointments")}>
                        Need to reschedule?
                      </button>
                    )}
                  </>
                ) : dash.awaitingScheduling.length ? (
                  <p className="mt-5 text-ivory/85">
                    We have received your payment for <strong>{dash.awaitingScheduling[0]!.service_name}</strong> ({dash.awaitingScheduling[0]!.reference}). Our team will confirm the date and time with you shortly.
                  </p>
                ) : (
                  <div className="mt-5 text-ivory/85">
                    <p>You have no upcoming consultation.</p>
                    <TLink to="/book" className="btn btn-bronze mt-6">
                      <span>Book a consultation</span>
                    </TLink>
                  </div>
                )}
              </article>

              {dash.nextFollowUp ? (
                followUpCard(dash.nextFollowUp)
              ) : (
                <article className="rounded-[6px] border border-charcoal/15 p-6 sm:p-8">
                  <p className="t-label flex items-center gap-2 text-bronze-ink">
                    <Repeat aria-hidden className="size-4" /> Follow-up
                  </p>
                  <p className="mt-5 text-ink-soft">No follow-up is scheduled yet. When Ravi Kushal schedules one, its date and any fee will appear here.</p>
                </article>
              )}

              {dash.outstanding.length > 0 && (
                <article className="rounded-[6px] border border-saffron/50 bg-gold/10 p-6 sm:p-8 lg:col-span-2">
                  <p className="t-label flex items-center gap-2 text-bronze-ink">
                    <CreditCard aria-hidden className="size-4" /> Payment due
                  </p>
                  <ul className="mt-4 grid gap-4">
                    {dash.outstanding.map((f) => (
                      <li key={f.id} className="flex flex-wrap items-center justify-between gap-4">
                        <span>
                          {f.type_label} on {fmtDate(f.due_at)} · <strong>{rupees(f.amount_paise!)}</strong>
                        </span>
                        {payButton(f)}
                      </li>
                    ))}
                  </ul>
                </article>
              )}

              {transcripts && transcripts.length > 0 && (
                <article className="rounded-[6px] border border-charcoal/15 p-6 sm:p-8 lg:col-span-2">
                  <p className="t-label flex items-center gap-2 text-bronze-ink">
                    <FileText aria-hidden className="size-4" /> Latest session transcript
                  </p>
                  <p className="mt-4">
                    {transcripts[0]!.service_name} · {fmtDate(transcripts[0]!.consultation_at)}
                  </p>
                  <button type="button" className="t-label link-u mt-4 text-burgundy" onClick={() => choose("transcripts")}>
                    Read it
                  </button>
                </article>
              )}
            </div>
          )}

          {appts && tab === "appointments" && (
            <div role="tabpanel" id="panel-appointments" aria-labelledby="tab-appointments" className="mt-10 grid gap-6">
              {appts.awaitingScheduling.map((b) => (
                <article key={b.reference} className="rounded-[6px] border border-saffron/40 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-serif text-[1.35rem]">{b.service_name}</p>
                    <Chip tone="gold">Awaiting scheduling</Chip>
                  </div>
                  <p className="t-small mt-2 text-ink-muted">
                    <span className="font-mono">{b.reference}</span> · paid — our team will confirm your date and time.
                  </p>
                </article>
              ))}
              {appts.appointments.length === 0 && appts.awaitingScheduling.length === 0 && <Empty>You have no consultations yet.</Empty>}
              {appts.appointments.map((a) => {
                const upcoming = ["PENDING", "CONFIRMED"].includes(a.status) && new Date(a.ends_at) > new Date();
                return (
                  <article key={a.id} className={`rounded-[6px] border p-6 sm:p-8 ${upcoming ? "border-saffron/40" : "border-charcoal/15"}`}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="font-serif text-[1.45rem] leading-tight">{a.service_name ?? "Consultation"}</p>
                      <Chip tone={a.status === "CONFIRMED" ? "gold" : a.status === "COMPLETED" ? "good" : a.status === "CANCELLED" ? "muted" : "warn"}>{APPT_STATUS[a.status]}</Chip>
                    </div>
                    <p className="mt-2 text-ink-soft">
                      {fmtDate(a.starts_at)} · {fmtTime(a.starts_at)} (IST) · {a.consultant_name}
                    </p>
                    <p className="t-small mt-1 text-ink-muted">
                      <span className="font-mono">{a.booking_reference ?? a.reference}</span>
                      {a.booking_payment_status && ` · ${PAY_STATUS[a.booking_payment_status] ?? a.booking_payment_status}`}
                    </p>
                    {upcoming && a.status === "CONFIRMED" && (
                      <ReschedulePanel
                        startsAt={a.starts_at}
                        consultant={a.consultant_name}
                        policy={a.reschedule}
                        loadSlots={(d) => portal.slots(a.id, d)}
                        move={async (startsAt) => {
                          await portal.reschedule(a.id, startsAt);
                          await reload();
                        }}
                      />
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {fus && tab === "follow-ups" && (
            <div role="tabpanel" id="panel-follow-ups" aria-labelledby="tab-follow-ups" className="mt-10 grid gap-6 lg:grid-cols-2">
              {fus.followUps.length === 0 && <Empty>No follow-ups yet. Any follow-up Ravi Kushal schedules will appear here with its date, time and fee.</Empty>}
              {fus.followUps.map((f) => followUpCard(f))}
            </div>
          )}

          {payments && tab === "payments" && (
            <div role="tabpanel" id="panel-payments" aria-labelledby="tab-payments" className="mt-10">
              {payments.length === 0 ? (
                <Empty>No payments yet.</Empty>
              ) : (
                <ul className="divide-y divide-charcoal/10 border-y border-charcoal/15">
                  {payments.map((p) => (
                    <li key={p.id} className="grid gap-2 py-5 sm:grid-cols-[1fr_auto_auto] sm:items-center sm:gap-8">
                      <span>
                        <span className="block">{p.kind === "FOLLOW_UP" ? `Follow-up${p.follow_up_at ? ` · ${fmtDate(p.follow_up_at)}` : ""}` : p.description}</span>
                        <span className="t-small text-ink-muted">
                          {fmtDate(p.paid_at ?? p.created_at)}
                          {p.booking_reference && <> · <span className="font-mono">{p.booking_reference}</span></>}
                          {p.method && ` · ${p.method.toUpperCase()}`}
                        </span>
                      </span>
                      <span className="font-serif text-[1.25rem]">{rupees(p.amount_paise)}</span>
                      <Chip tone={p.status === "PAID" ? "good" : p.status === "FAILED" ? "warn" : "muted"}>
                        {p.refunded_amount_paise > 0 && p.status !== "REFUNDED" ? `Refunded ${rupees(p.refunded_amount_paise)}` : (PAY_STATUS[p.status] ?? p.status)}
                      </Chip>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {transcripts && tab === "transcripts" && (
            <div role="tabpanel" id="panel-transcripts" aria-labelledby="tab-transcripts" className="mt-10 grid max-w-[52rem] gap-4">
              {transcripts.length === 0 && <Empty>Your session transcripts will appear here after your consultation, once Ravi Kushal publishes them.</Empty>}
              {transcripts.map((t, i) => (
                <details key={t.id} open={i === 0} className="group rounded-[6px] border border-charcoal/15 p-6 open:border-saffron/40 sm:p-8">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
                    <span>
                      <span className="block font-serif text-[1.35rem]">{t.service_name}</span>
                      <span className="t-small text-ink-muted">
                        Consultation on {fmtDate(t.consultation_at)} · published {fmtDate(t.published_at)}
                      </span>
                    </span>
                    <Sparkles aria-hidden className="size-4 text-saffron transition-transform group-open:rotate-45" />
                  </summary>
                  <div className="mt-6 whitespace-pre-wrap break-words border-t border-charcoal/10 pt-6 text-[1.02rem] leading-relaxed">{t.text}</div>
                </details>
              ))}
            </div>
          )}
        </div>
      </section>
    </Page>
  );
}
