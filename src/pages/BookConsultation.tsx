import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, Loader2, Lock, Phone } from "lucide-react";
import { Page } from "../components/layout/Page";
import { PageHero } from "../components/layout/PageHero";
import { useApp } from "../components/layout/AppContext";
import { BookingProgress, type StepDef } from "../components/booking/BookingProgress";
import { FloorPlanUpload } from "../components/booking/FloorPlanUpload";
import { Field, StepHeading, StepNav } from "../components/booking/FormParts";
import { TLink } from "../components/ui/TLink";
import { gsap, useGSAP, prefersReducedMotion } from "../lib/gsap";
import { api, ApiError, bookingToken, loadCatalogue, type BookingSummary, type Category, type FloorPlanRule } from "../lib/booking/api";
import { getAttribution, trackConsultationViewed, trackFormStarted } from "../lib/booking/attribution";
import { loadRazorpay, type RazorpayFailure, type RazorpaySuccess } from "../lib/booking/razorpay";
import { InternationalPay } from "../lib/booking/checkout";
import { normalizePhone, validateDetails, type DetailFields } from "../lib/booking/validation";
import { bookingCategories, isCategorySlug } from "../data/booking";
import { inr } from "../data/pricing";
import { site } from "../data/site";

type StepKey = "select" | "details" | "documents" | "payment";
type Notice = { tone: "error" | "info"; text: ReactNode } | null;
type Draft = { key: string; token: string; booking: BookingSummary };

const emptyFields: DetailFields = { fullName: "", phone: "", email: "", message: "" };

const floorPlanNote: Record<FloorPlanRule, string> = {
  required: "Floor plan needed",
  optional: "Floor plan optional",
  hidden: "No floor plan needed",
};

/** Unknown categories (e.g. an old link) fall back to the booking hub. */
export default function BookConsultation() {
  const { category } = useParams();
  return isCategorySlug(category) ? <BookingFlow categorySlug={category} /> : <Navigate to="/book" replace />;
}

function BookingFlow({ categorySlug }: { categorySlug: string }) {
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const { go, scrollTo, lockScroll } = useApp();

  const [catalogue, setCatalogue] = useState<Category[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [serviceCode, setServiceCode] = useState<string | null>(search.get("service"));
  const [step, setStep] = useState<StepKey>("select");
  const [fields, setFields] = useState<DetailFields>(emptyFields);
  const [errors, setErrors] = useState<Partial<Record<keyof DetailFields, string>>>({});
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const panel = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  const fetchCatalogue = () => {
    setLoadError(null);
    loadCatalogue().then(setCatalogue, (e: Error) => setLoadError(e.message));
  };
  useEffect(trackConsultationViewed, []);
  useEffect(fetchCatalogue, []);

  // A different category in the URL (tabs, nav links) restarts the flow at step 1.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setServiceCode(search.get("service"));
    setStep("select");
    setNotice(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categorySlug]);

  const category = catalogue?.find((c) => c.slug === categorySlug);
  const service = category?.services.find((s) => s.code === serviceCode) ?? null;
  const rule: FloorPlanRule = service?.floorPlan ?? "required";

  const steps: StepDef[] = useMemo(
    () => [
      { key: "select", label: "Select consultation" },
      { key: "details", label: "Your details" },
      ...(rule === "hidden" ? [] : [{ key: "documents", label: "Upload documents", hint: rule === "optional" ? "Optional" : undefined }]),
      { key: "payment", label: "Payment" },
      { key: "confirmation", label: "Confirmation" },
    ],
    [rule],
  );
  const stepIndex = steps.findIndex((s) => s.key === step);

  // Funnel: the consultation form counts as "started" when the details step opens (consented visitors only).
  useEffect(() => {
    if (step === "details") trackFormStarted(categorySlug);
  }, [step, categorySlug]);

  // Step transitions: a short rise, consistent with the site's motion language.
  useGSAP(
    () => {
      if (!panel.current || prefersReducedMotion()) return;
      gsap.fromTo(panel.current, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "expo.out" });
    },
    { dependencies: [step], scope: panel },
  );

  const goStep = (s: StepKey) => {
    setNotice(null);
    setStep(s);
    if (panel.current) scrollTo(panel.current, -140);
  };

  // A draft booking is only re-used while the submitted details are unchanged.
  const draftKey = JSON.stringify([categorySlug, serviceCode, fields.fullName.trim(), normalizePhone(fields.phone), fields.email.trim().toLowerCase(), fields.message.trim()]);

  const submitDetails = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateDetails(fields);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(`b-${first}`)?.focus();
      return;
    }
    if (draft && draft.key === draftKey) {
      goStep(rule === "hidden" ? "payment" : "documents");
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const res = await api.createBooking({
        ...fields,
        categorySlug,
        serviceCode,
        attribution: getAttribution(),
      });
      bookingToken.set(res.booking.reference, res.accessToken);
      setDraft({ key: draftKey, token: res.accessToken, booking: res.booking });
      goStep(res.booking.floorPlan === "hidden" ? "payment" : "documents");
    } catch (err) {
      const e = err as ApiError;
      if (e.fields && Object.keys(e.fields).length) setErrors(e.fields as typeof errs);
      setNotice({ tone: "error", text: e.message });
    } finally {
      setBusy(false);
    }
  };

  const pay = async () => {
    if (!draft) return;
    const { reference } = draft.booking;
    setBusy(true);
    setNotice(null);
    try {
      const order = await api.createOrder(reference, draft.token);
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
        notes: { booking_reference: order.reference },
        theme: { color: "#a9824d" },
        handler: (resp: RazorpaySuccess) => {
          succeeded = true;
          lockScroll(false);
          void verify(resp);
        },
        modal: {
          confirm_close: true,
          ondismiss: () => {
            lockScroll(false);
            if (succeeded) return;
            setBusy(false);
            if (failure) {
              setNotice({
                tone: "error",
                text: `Payment was not completed${failure.description ? ` — ${failure.description}` : ""}. Your booking is saved; you can try again with another method.`,
              });
            } else {
              void api.checkoutEvent({ reference, orderId: order.orderId, type: "dismissed" }, draft.token);
              setNotice({ tone: "info", text: "Payment cancelled. Nothing has been charged — your details are saved, so you can pay whenever you’re ready." });
            }
          },
        },
      });
      rzp.on("payment.failed", (r) => {
        failure = r.error;
        void api.checkoutEvent(
          { reference, orderId: order.orderId, type: "failed", paymentId: r.error.metadata?.payment_id, code: r.error.code, description: r.error.description },
          draft.token,
        );
      });
      lockScroll(true);
      rzp.open();
    } catch (err) {
      lockScroll(false);
      setBusy(false);
      const e = err as ApiError;
      if (e.code === "FLOOR_PLAN_REQUIRED") {
        goStep("documents");
        setNotice({ tone: "error", text: e.message });
        return;
      }
      setNotice({ tone: "error", text: e.message });
    }
  };

  const verify = async (resp: RazorpaySuccess) => {
    if (!draft) return;
    setNotice({ tone: "info", text: "Payment received — confirming with the bank…" });
    try {
      await api.verify({ reference: draft.booking.reference, ...resp }, draft.token);
      go(`/book/confirmation/${draft.booking.reference}`);
    } catch (err) {
      const e = err as ApiError;
      if (e.status === 0 || e.status >= 500) {
        // Network trouble after paying: the webhook settles the booking; the confirmation page re-checks.
        go(`/book/confirmation/${draft.booking.reference}`);
        return;
      }
      setBusy(false);
      setNotice({
        tone: "error",
        text: (
          <>
            {e.message} Your reference is <strong className="font-mono">{draft.booking.reference}</strong>. Call{" "}
            <a className="link-u" href={site.phoneHref}>
              {site.phone}
            </a>{" "}
            if money was deducted.
          </>
        ),
      });
    }
  };

  // Tabs come from the live catalogue (CRM-managed); the static list only fills in while it loads.
  const tabs = catalogue ? catalogue.map((c) => ({ slug: c.slug, title: c.name })) : bookingCategories;

  const selectCategory = (slug: string) => {
    if (slug !== categorySlug) navigate(`/book/${slug}`, { replace: true });
  };

  const priceLabel = service?.price ? inr(service.price.amountInr) : null;

  // Unknown or disabled category (e.g. an old link): back to the booking hub.
  if (catalogue && !category) return <Navigate to="/book" replace />;

  return (
    <Page
      title="Book a consultation"
      description="Book a Vastu consultation with Vaastava for your home, office or commercial premises, factory, or a concessional consultation for low-income families."
      path="/book"
    >
      <PageHero
        label="Consultation"
        crumbs={[{ label: "Book", to: "/book" }]}
        title={
          <>
            Book your <em className="text-terracotta">consultation.</em>
          </>
        }
        intro="Choose your consultation, share a few details and your floor plan, and pay securely. Our team then contacts you to fix the appointment."
      />

      <section className="section-y bg-ivory pt-12">
        <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-16">
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
              <BookingProgress steps={steps} current={stepIndex} />
              {service && step !== "select" && (
                <div className="mt-8 hidden border border-charcoal/12 bg-cream/60 p-6 lg:block">
                  <p className="t-label text-ink-muted">{category?.name}</p>
                  <p className="t-h4 mt-2">{service.name}</p>
                  {priceLabel && <p className="mt-4 font-mono text-lg text-burgundy">{priceLabel}</p>}
                </div>
              )}
              <p className="t-small mt-8 hidden text-ink-muted lg:block">
                Questions before booking? Call{" "}
                <a href={site.phoneHref} className="link-u text-burgundy">
                  {site.phone}
                </a>
              </p>
            </div>
          </aside>

          <div ref={panel} className="min-w-0 lg:col-span-8">
            {notice && (
              <div
                role={notice.tone === "error" ? "alert" : "status"}
                className={`mb-8 border-l-2 px-5 py-4 text-[0.95rem] ${notice.tone === "error" ? "border-error bg-error/5 text-error" : "border-saffron bg-butter/60 text-ink"}`}
              >
                {notice.text}
              </div>
            )}

            {/* ───────────── 01 Select ───────────── */}
            {step === "select" && (
              <div>
                <StepHeading index={stepIndex} title="Select your consultation" />
                <fieldset className="mt-10">
                  <legend className="t-label text-ink-muted">Consultation category</legend>
                  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {tabs.map((c) => {
                      const on = c.slug === categorySlug;
                      return (
                        <label
                          key={c.slug}
                          className={`relative flex cursor-pointer flex-col justify-between gap-2 border px-4 py-4 transition-colors duration-500 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-terracotta-ink ${
                            on ? "border-burgundy bg-burgundy text-ivory" : "border-charcoal/15 bg-ivory hover:border-saffron"
                          }`}
                        >
                          <input type="radio" name="category" value={c.slug} checked={on} onChange={() => selectCategory(c.slug)} className="sr-only" />
                          <span className="font-serif text-[1.35rem] leading-[1.05]">{c.title}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                {!catalogue && !loadError && (
                  <div className="mt-10 grid gap-3" aria-busy="true" aria-label="Loading consultations">
                    {[0, 1, 2, 3].map((i) => (
                      <div key={i} className="h-[4.5rem] animate-pulse bg-cream" />
                    ))}
                  </div>
                )}

                {loadError && (
                  <div role="alert" className="mt-10 border-y border-charcoal/15 py-8">
                    <p className="t-h4">We couldn’t load the consultations.</p>
                    <p className="mt-3 text-ink-muted">{loadError}</p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <button type="button" onClick={fetchCatalogue} className="btn btn-solid">
                        <span>Try again</span>
                      </button>
                      <a href={site.phoneHref} className="btn btn-ghost">
                        <Phone aria-hidden className="size-4" strokeWidth={1.5} />
                        <span>Call {site.phone}</span>
                      </a>
                    </div>
                  </div>
                )}

                {category && category.services.length === 0 && (
                  <div className="mt-10 border-y border-charcoal/15 py-10">
                    <p className="t-label text-terracotta-ink">{category.name}</p>
                    <p className="t-h3 mt-4 max-w-[24ch]">Online booking opens soon.</p>
                    <p className="mt-4 max-w-[36rem] text-ink-muted">{category.unavailableMessage ?? "Options for this consultation are being finalised. Please contact us."}</p>
                    <div className="mt-8 flex flex-wrap gap-3">
                      <a href={site.phoneHref} className="btn btn-bronze">
                        <Phone aria-hidden className="size-4" strokeWidth={1.5} />
                        <span>Call {site.phone}</span>
                      </a>
                      <TLink to={`/contact?topic=${encodeURIComponent(category.name + " consultation")}`} className="btn btn-ghost">
                        <span>Send an enquiry</span>
                      </TLink>
                    </div>
                  </div>
                )}

                {category && category.services.length > 0 && (
                  <fieldset className="mt-10">
                    <legend className="t-label text-ink-muted">Consultation type</legend>
                    {category.description && <p className="mt-2 text-sm text-ink-muted">{category.description}</p>}
                    <ul className="mt-5 border-t border-charcoal/15">
                      {category.services.map((s, i) => {
                        const on = s.code === serviceCode;
                        return (
                          <li key={s.id} className="border-b border-charcoal/15">
                            <label
                              className={`group grid cursor-pointer grid-cols-[2.25rem_1fr_auto] items-center gap-x-4 gap-y-1 px-1 py-5 transition-colors duration-500 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-terracotta-ink ${on ? "bg-butter/60" : "hover:bg-cream/70"}`}
                            >
                              <input type="radio" name="service" value={s.code} checked={on} onChange={() => setServiceCode(s.code)} className="sr-only" />
                              <span
                                aria-hidden
                                className={`flex size-6 items-center justify-center rounded-full border transition-colors ${on ? "border-burgundy" : "border-charcoal/30 group-hover:border-saffron"}`}
                              >
                                <span className={`size-2.5 rounded-full bg-burgundy transition-transform duration-300 ${on ? "scale-100" : "scale-0"}`} />
                              </span>
                              <span className="min-w-0">
                                <span className="t-label mr-3 text-ink-faint">{String(i + 1).padStart(2, "0")}</span>
                                <span className="text-[1.08rem] font-medium">{s.name}</span>
                                <span className="t-label mt-1 block text-ink-muted">{floorPlanNote[s.floorPlan]}</span>
                              </span>
                              <span className={`text-right font-mono ${s.price ? "text-burgundy" : "text-sm text-ink-faint"}`}>
                                {s.price ? inr(s.price.amountInr) : "Price not published"}
                              </span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>

                    {service && !service.price && (
                      <div role="status" className="mt-6 border-l-2 border-saffron bg-butter/50 px-5 py-4 text-[0.95rem]">
                        Online booking for <strong>{service.name}</strong> opens once its fee is published. Please call{" "}
                        <a className="link-u text-burgundy" href={site.phoneHref}>
                          {site.phone}
                        </a>{" "}
                        to book it now.
                      </div>
                    )}

                    <div className="mt-10 flex flex-wrap items-center gap-5">
                      <button type="button" className="btn btn-solid" disabled={!service?.price} onClick={() => goStep("details")} aria-disabled={!service?.price}>
                        <span>Continue</span>
                        <ArrowRight aria-hidden className="btn-icon size-4" strokeWidth={1.5} />
                      </button>
                      {!service && <p className="t-small text-ink-muted">Choose a consultation type to continue.</p>}
                    </div>
                  </fieldset>
                )}
              </div>
            )}

            {/* ───────────── 02 Details ───────────── */}
            {step === "details" && service && (
              <form noValidate onSubmit={submitDetails}>
                <StepHeading index={stepIndex} title="Your details" />
                <div className="mt-10 grid gap-8 sm:grid-cols-2">
                  <Field id="fullName" label="Full name" autoComplete="name" value={fields.fullName} error={errors.fullName} onChange={(v) => setFields({ ...fields, fullName: v })} />
                  <Field
                    id="phone"
                    label="Phone number"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder="98450 12345"
                    hint="Indian mobile, or include the country code (e.g. +44…)"
                    value={fields.phone}
                    error={errors.phone}
                    onChange={(v) => setFields({ ...fields, phone: v })}
                  />
                  <div className="sm:col-span-2">
                    <Field id="email" label="Email address (optional)" type="email" autoComplete="email" value={fields.email} error={errors.email} onChange={(v) => setFields({ ...fields, email: v })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="b-message" className="t-label text-ink-muted">
                      Your concern / description <span aria-hidden className="text-bronze-ink">*</span>
                    </label>
                    <textarea
                      id="b-message"
                      rows={6}
                      value={fields.message}
                      onChange={(e) => setFields({ ...fields, message: e.target.value })}
                      aria-invalid={!!errors.message}
                      aria-describedby={errors.message ? "b-message-err" : "b-message-hint"}
                      maxLength={4000}
                      required
                      className="field resize-y"
                      placeholder="Tell us about the property and what you would like guidance on."
                    />
                    {errors.message ? (
                      <p id="b-message-err" className="mt-2 text-sm text-error">
                        {errors.message}
                      </p>
                    ) : (
                      <p id="b-message-hint" className="t-small mt-2 text-ink-muted">
                        {fields.message.trim().length}/4000 · at least 10 characters
                      </p>
                    )}
                  </div>
                </div>
                <StepNav onBack={() => goStep("select")}>
                  <button type="submit" className="btn btn-solid" disabled={busy}>
                    <span>{busy ? "Saving…" : "Continue"}</span>
                    {busy ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <ArrowRight aria-hidden className="btn-icon size-4" strokeWidth={1.5} />}
                  </button>
                </StepNav>
              </form>
            )}

            {/* ───────────── 03 Documents ───────────── */}
            {step === "documents" && draft && (
              <div>
                <StepHeading index={stepIndex} title={draft.booking.floorPlan === "required" ? "Upload your floor plan" : "Upload your floor plan (optional)"} />
                <p className="mt-5 max-w-[38rem] text-ink-muted">
                  {draft.booking.floorPlan === "required"
                    ? "A floor plan of the property is needed for this consultation. A clear scan, photo or drawing export is fine."
                    : "If you have a floor plan, site plan or sketch, add it here. You can also continue without one."}
                </p>
                <div className="mt-8">
                  <FloorPlanUpload
                    reference={draft.booking.reference}
                    token={draft.token}
                    required={draft.booking.floorPlan === "required"}
                    documents={draft.booking.documents}
                    onChange={(b) => setDraft({ ...draft, booking: b })}
                    onBusyChange={setUploading}
                  />
                </div>
                <StepNav onBack={() => goStep("details")} backDisabled={uploading}>
                  <button
                    type="button"
                    className="btn btn-solid"
                    disabled={uploading || (draft.booking.floorPlan === "required" && draft.booking.documents.length === 0)}
                    onClick={() => goStep("payment")}
                  >
                    <span>{draft.booking.documents.length === 0 && draft.booking.floorPlan === "optional" ? "Continue without a plan" : "Continue"}</span>
                    <ArrowRight aria-hidden className="btn-icon size-4" strokeWidth={1.5} />
                  </button>
                </StepNav>
              </div>
            )}

            {/* ───────────── 04 Payment ───────────── */}
            {step === "payment" && draft && (
              <div>
                <StepHeading index={stepIndex} title="Review and pay" />
                <dl className="mt-10 border-t border-charcoal/15">
                  {(
                    [
                      ["Name", draft.booking.fullName],
                      ["Phone", normalizePhone(fields.phone)],
                      ["Email", fields.email.trim() || "Not provided"],
                      ["Consultation", `${draft.booking.category} · ${draft.booking.service}`],
                      [
                        "Floor plan",
                        draft.booking.floorPlan === "hidden"
                          ? "Not needed for this consultation"
                          : draft.booking.documents[0]?.filename ?? "Not provided",
                      ],
                      ["Booking reference", <span className="font-mono tracking-wider">{draft.booking.reference}</span>],
                    ] as [string, ReactNode][]
                  ).map(([k, v]) => (
                    <div key={k} className="grid gap-1 border-b border-charcoal/15 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
                      <dt className="t-label pt-1 text-ink-muted">{k}</dt>
                      <dd className="min-w-0 break-words">{v}</dd>
                    </div>
                  ))}
                  <div className="grid items-baseline gap-1 py-6 sm:grid-cols-[11rem_1fr] sm:gap-6">
                    <dt className="t-label text-ink-muted">Consultation fee</dt>
                    <dd className="font-serif text-[2.6rem] leading-none text-burgundy">{inr(draft.booking.amount!.amountInr)}</dd>
                  </div>
                </dl>

                <p className="mt-2 max-w-[40rem] border-l-2 border-saffron bg-butter/40 px-5 py-4 text-[0.95rem]">
                  Your appointment date and time are not fixed yet. After payment, the Vaastava team reviews your booking and contacts you to schedule it.
                </p>

                <StepNav onBack={() => goStep(draft.booking.floorPlan === "hidden" ? "details" : "documents")} backDisabled={busy}>
                  <button type="button" className="btn btn-bronze min-h-14 px-8" onClick={pay} disabled={busy}>
                    {busy ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Lock aria-hidden className="size-4" strokeWidth={1.6} />}
                    <span>{busy ? "Opening secure payment…" : `Pay ${inr(draft.booking.amount!.amountInr)} securely`}</span>
                  </button>
                </StepNav>
                <p className="t-small mt-6 max-w-[34rem] text-ink-muted">
                  Payments are processed by Razorpay (UPI, cards, net banking, wallets). Vaastava never sees your card or bank details.
                </p>
                <InternationalPay reference={draft.booking.reference} token={draft.token} disabled={busy} />
              </div>
            )}
          </div>
        </div>
      </section>
    </Page>
  );
}
