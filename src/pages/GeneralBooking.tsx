import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Navigate, useParams } from "react-router-dom";
import { ArrowRight, Loader2, Lock, Phone, Send } from "lucide-react";
import { Page } from "../components/layout/Page";
import { PageHero } from "../components/layout/PageHero";
import { useApp } from "../components/layout/AppContext";
import { BookingProgress, type StepDef } from "../components/booking/BookingProgress";
import { FloorPlanUpload } from "../components/booking/FloorPlanUpload";
import { Field, StepHeading, StepNav } from "../components/booking/FormParts";
import { TLink } from "../components/ui/TLink";
import { gsap, useGSAP, prefersReducedMotion } from "../lib/gsap";
import { api, ApiError, bookingToken, type BookingSummary, type FormField } from "../lib/booking/api";
import { getAttribution, trackConsultationViewed, trackFormStarted } from "../lib/booking/attribution";
import { useCatalogue } from "../lib/booking/catalogue";
import { InternationalPay, useCheckout, type Notice } from "../lib/booking/checkout";
import { normalizePhone, todayIstDate, validateAnswers, validateDetails, validateLocation, type DetailFields, type LocationFields } from "../lib/booking/validation";
import { durationLabel } from "../data/booking";
import { inr } from "../data/pricing";
import { site } from "../data/site";

type StepKey = "details" | "documents" | "review";
type Draft = { key: string; token: string; booking: BookingSummary };
type Errors = Record<string, string>;

const emptyDetails: DetailFields = { fullName: "", phone: "", email: "", message: "" };
const emptyLocation: LocationFields = { city: "", state: "", country: "India" };

/** /general-consultation/:category/:service — one booking form for every general consultation, driven by its CRM configuration. */
export default function GeneralBooking() {
  const { category = "", service = "" } = useParams();
  const { categories, error } = useCatalogue("general");
  const cat = categories?.find((c) => c.slug === category);
  const svc = cat?.services.find((s) => s.code === service);
  if (categories && !svc) return <Navigate to="/general-consultation" replace />;
  return <GeneralBookingFlow key={`${category}/${service}`} categoryName={cat?.name} categorySlug={category} service={svc} loadError={error} />;
}

function GeneralBookingFlow({
  categorySlug,
  categoryName,
  service,
  loadError,
}: {
  categorySlug: string;
  categoryName?: string;
  service?: NonNullable<ReturnType<typeof useCatalogue>["categories"]>[number]["services"][number];
  loadError: string | null;
}) {
  const { go, scrollTo } = useApp();
  const [step, setStep] = useState<StepKey>("details");
  const [details, setDetails] = useState<DetailFields>(emptyDetails);
  const [location, setLocation] = useState<LocationFields>(emptyLocation);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Errors>({});
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const { pay, busy: paying } = useCheckout(setNotice);
  const panel = useRef<HTMLDivElement>(null);

  const onRequest = service?.pricingType === "ON_REQUEST";
  const rule = service?.floorPlan ?? "hidden";
  const docLabel = service?.document.label ?? "Supporting document";
  const bookable = !!service && (onRequest || !!service.price);
  const busy = saving || paying;

  const steps: StepDef[] = useMemo(
    () => [
      { key: "details", label: "Your details" },
      ...(rule === "hidden" ? [] : [{ key: "documents", label: "Upload documents", hint: rule === "optional" ? "Optional" : undefined }]),
      { key: "review", label: onRequest ? "Review and submit" : "Review and pay" },
      { key: "confirmation", label: "Confirmation" },
    ],
    [rule, onRequest],
  );
  const stepIndex = steps.findIndex((s) => s.key === step);

  useEffect(trackConsultationViewed, []);
  useEffect(() => {
    if (service) trackFormStarted(categorySlug);
  }, [service, categorySlug]);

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

  const fields = service?.formFields ?? [];
  const draftKey = JSON.stringify([service?.id, details, normalizePhone(details.phone), location, answers]);

  const submitDetails = async (e: FormEvent) => {
    e.preventDefault();
    if (!service) return;
    const errs: Errors = { ...validateDetails(details), ...validateLocation(location), ...validateAnswers(fields, answers) };
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(`b-${first.replace(".", "-")}`)?.focus();
      return;
    }
    if (draft && draft.key === draftKey) {
      goStep(rule === "hidden" ? "review" : "documents");
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const res = await api.createBooking({
        ...details,
        ...location,
        categorySlug,
        serviceCode: service.code,
        formData: Object.fromEntries(fields.map((f) => [f.key, (answers[f.key] ?? "").trim()]).filter(([, v]) => v)),
        attribution: getAttribution(),
      });
      bookingToken.set(res.booking.reference, res.accessToken);
      setDraft({ key: draftKey, token: res.accessToken, booking: res.booking });
      goStep(res.booking.floorPlan === "hidden" ? "review" : "documents");
    } catch (err) {
      const ae = err as ApiError;
      if (ae.fields && Object.keys(ae.fields).length) setErrors(ae.fields);
      setNotice({ tone: "error", text: ae.message });
    } finally {
      setSaving(false);
    }
  };

  const submitRequest = async () => {
    if (!draft) return;
    setSaving(true);
    setNotice(null);
    try {
      await api.requestQuote(draft.booking.reference, draft.token);
      go(`/book/confirmation/${draft.booking.reference}`);
    } catch (err) {
      const ae = err as ApiError;
      setSaving(false);
      if (ae.code === "DOCUMENT_REQUIRED") goStep("documents");
      setNotice({ tone: "error", text: ae.message });
    }
  };

  const startPayment = async () => {
    if (!draft || !draft.booking.amount) return;
    const e = await pay(draft.booking.reference, draft.token, {
      shownPaise: draft.booking.amount.amountPaise,
      // The server re-read the CRM price; refresh the review so the customer sees exactly what Razorpay will charge.
      onPriceChanged: () => void api.getBooking(draft.booking.reference, draft.token).then((b) => setDraft({ ...draft, booking: b })),
    });
    if (e?.code === "FLOOR_PLAN_REQUIRED") goStep("documents");
  };

  const fee = !service ? null : onRequest ? "On request" : service.price ? inr(service.price.amountInr) : null;

  return (
    <Page
      title={service ? `Book ${service.name}` : "Book a general consultation"}
      description="Book a general consultation with Vaastava: share a few details and pay securely, or request a quote."
      path={`/general-consultation/${categorySlug}/${service?.code ?? ""}`}
    >
      <PageHero
        label="General consultation"
        crumbs={[{ label: "General consultation", to: "/general-consultation" }]}
        title={
          <>
            {service ? service.name : "Book your"} <em className="text-terracotta">consultation.</em>
          </>
        }
        intro={
          onRequest
            ? "Share a few details about what you would like guidance on. The fee for this consultation is quoted individually — our team sends you a quote, and you pay only once you accept it."
            : "Share a few details about what you would like guidance on and pay securely. Our team then contacts you to fix the appointment."
        }
      />

      <section className="section-y bg-ivory pt-12">
        <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-16">
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
              <BookingProgress steps={steps} current={stepIndex} />
              {service && (
                <div className="mt-8 border border-charcoal/12 bg-cream/60 p-6">
                  <p className="t-label text-ink-muted">{categoryName}</p>
                  <p className="t-h4 mt-2">{service.name}</p>
                  <p className="t-label mt-3 text-ink-muted">{durationLabel(service.durationMinutes)}</p>
                  {fee && <p className="mt-4 font-mono text-lg text-burgundy">{fee}</p>}
                  <TLink to="/general-consultation" className="link-u t-small mt-4 inline-block text-ink-muted">
                    Choose a different consultation
                  </TLink>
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

            {!service && !loadError && (
              <div className="grid gap-3" aria-busy="true" aria-label="Loading the consultation">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-[4.5rem] animate-pulse bg-cream" />
                ))}
              </div>
            )}

            {loadError && (
              <div role="alert" className="border-y border-charcoal/15 py-8">
                <p className="t-h4">We couldn’t load this consultation.</p>
                <p className="mt-3 text-ink-muted">{loadError}</p>
                <a href={site.phoneHref} className="btn btn-ghost mt-6">
                  <Phone aria-hidden className="size-4" strokeWidth={1.5} />
                  <span>Call {site.phone}</span>
                </a>
              </div>
            )}

            {service && !bookable && (
              <div className="border-y border-charcoal/15 py-10">
                <p className="t-h3 max-w-[24ch]">Online booking opens soon.</p>
                <p className="mt-4 max-w-[36rem] text-ink-muted">The fee for {service.name} has not been published yet. Please call us to book it now.</p>
                <a href={site.phoneHref} className="btn btn-bronze mt-8">
                  <Phone aria-hidden className="size-4" strokeWidth={1.5} />
                  <span>Call {site.phone}</span>
                </a>
              </div>
            )}

            {/* ───────────── Details ───────────── */}
            {service && bookable && step === "details" && (
              <form noValidate onSubmit={submitDetails}>
                <StepHeading index={stepIndex} title="Your details" />
                <div className="mt-10 grid gap-8 sm:grid-cols-2">
                  <Field id="fullName" label="Full name" autoComplete="name" value={details.fullName} error={errors.fullName} onChange={(v) => setDetails({ ...details, fullName: v })} />
                  <Field
                    id="phone"
                    label="Mobile number"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder="98450 12345"
                    hint="Indian mobile, or include the country code (e.g. +44…)"
                    value={details.phone}
                    error={errors.phone}
                    onChange={(v) => setDetails({ ...details, phone: v })}
                  />
                  <div className="sm:col-span-2">
                    <Field id="email" label="Email address (optional)" type="email" autoComplete="email" value={details.email} error={errors.email} onChange={(v) => setDetails({ ...details, email: v })} />
                  </div>
                  <Field id="city" label="City" autoComplete="address-level2" value={location.city} error={errors.city} onChange={(v) => setLocation({ ...location, city: v })} maxLength={100} />
                  <Field id="state" label="State" autoComplete="address-level1" value={location.state} error={errors.state} onChange={(v) => setLocation({ ...location, state: v })} maxLength={100} />
                  <div className="sm:col-span-2 sm:max-w-[calc(50%-1rem)]">
                    <Field id="country" label="Country" autoComplete="country-name" value={location.country} error={errors.country} onChange={(v) => setLocation({ ...location, country: v })} maxLength={100} />
                  </div>

                  {fields.map((f) => (
                    <div key={f.key} className={f.type === "textarea" ? "sm:col-span-2" : ""}>
                      <DynamicField field={f} value={answers[f.key] ?? ""} error={errors[`form.${f.key}`]} onChange={(v) => setAnswers({ ...answers, [f.key]: v })} />
                    </div>
                  ))}

                  <div className="sm:col-span-2">
                    <label htmlFor="b-message" className="t-label text-ink-muted">
                      Your question / what you would like guidance on <span aria-hidden className="text-bronze-ink">*</span>
                    </label>
                    <textarea
                      id="b-message"
                      rows={6}
                      value={details.message}
                      onChange={(e) => setDetails({ ...details, message: e.target.value })}
                      aria-invalid={!!errors.message}
                      aria-describedby={errors.message ? "b-message-err" : "b-message-hint"}
                      maxLength={4000}
                      required
                      className="field resize-y"
                      placeholder="Describe your situation and the question you would like the consultant to address."
                    />
                    {errors.message ? (
                      <p id="b-message-err" className="mt-2 text-sm text-error">
                        {errors.message}
                      </p>
                    ) : (
                      <p id="b-message-hint" className="t-small mt-2 text-ink-muted">
                        {details.message.trim().length}/4000 · at least 10 characters
                      </p>
                    )}
                  </div>
                </div>
                <StepNav onBack={() => go("/general-consultation")}>
                  <button type="submit" className="btn btn-solid" disabled={busy}>
                    <span>{saving ? "Saving…" : "Continue"}</span>
                    {saving ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <ArrowRight aria-hidden className="btn-icon size-4" strokeWidth={1.5} />}
                  </button>
                </StepNav>
              </form>
            )}

            {/* ───────────── Documents ───────────── */}
            {service && step === "documents" && draft && (
              <div>
                <StepHeading index={stepIndex} title={rule === "required" ? `Upload your ${docLabel.toLowerCase()}` : `Upload your ${docLabel.toLowerCase()} (optional)`} />
                <p className="mt-5 max-w-[38rem] text-ink-muted">
                  {service.document.hint ?? (rule === "required" ? "This document is needed for the consultation." : "If you have a relevant document, add it here. You can also continue without one.")}
                </p>
                <div className="mt-8">
                  <FloorPlanUpload
                    reference={draft.booking.reference}
                    token={draft.token}
                    required={rule === "required"}
                    documents={draft.booking.documents}
                    label={docLabel}
                    onChange={(b) => setDraft({ ...draft, booking: b })}
                    onBusyChange={setUploading}
                  />
                </div>
                <StepNav onBack={() => goStep("details")} backDisabled={uploading}>
                  <button type="button" className="btn btn-solid" disabled={uploading || (rule === "required" && draft.booking.documents.length === 0)} onClick={() => goStep("review")}>
                    <span>{draft.booking.documents.length === 0 && rule === "optional" ? "Continue without a document" : "Continue"}</span>
                    <ArrowRight aria-hidden className="btn-icon size-4" strokeWidth={1.5} />
                  </button>
                </StepNav>
              </div>
            )}

            {/* ───────────── Review ───────────── */}
            {service && step === "review" && draft && (
              <div>
                <StepHeading index={stepIndex} title={onRequest ? "Review and submit" : "Review and pay"} />
                <dl className="mt-10 border-t border-charcoal/15">
                  {(
                    [
                      ["Name", draft.booking.fullName],
                      ["Mobile", normalizePhone(details.phone)],
                      ["Email", details.email.trim() || "Not provided"],
                      ["Location", [location.city, location.state, location.country].map((x) => x.trim()).filter(Boolean).join(", ")],
                      ["Consultation", `${draft.booking.category} · ${draft.booking.service}`],
                      ["Duration", durationLabel(service.durationMinutes)],
                      ...fields.filter((f) => answers[f.key]?.trim()).map((f) => [f.label, answers[f.key]!.trim()] as [string, ReactNode]),
                      ...(rule === "hidden" ? [] : [[docLabel, draft.booking.documents[0]?.filename ?? "Not provided"] as [string, ReactNode]]),
                      ["Reference", <span className="font-mono tracking-wider">{draft.booking.reference}</span>],
                      ...(onRequest
                        ? []
                        : ([
                            ["Consultation fee", draft.booking.amount ? <span className="font-mono">{inr(draft.booking.amount.amountInr)}</span> : "—"],
                            ["Payment method", "Razorpay secure checkout — UPI, cards, net banking or wallets"],
                          ] as [string, ReactNode][])),
                    ] as [string, ReactNode][]
                  ).map(([k, v]) => (
                    <div key={k} className="grid gap-1 border-b border-charcoal/15 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
                      <dt className="t-label pt-1 text-ink-muted">{k}</dt>
                      <dd className="min-w-0 break-words">{v}</dd>
                    </div>
                  ))}
                  <div className="grid items-baseline gap-1 py-6 sm:grid-cols-[11rem_1fr] sm:gap-6">
                    <dt className="t-label text-ink-muted">{onRequest ? "Consultation fee" : "Total payable"}</dt>
                    <dd className="font-serif text-[2.6rem] leading-none text-burgundy">{draft.booking.amount ? inr(draft.booking.amount.amountInr) : "On request"}</dd>
                  </div>
                </dl>

                <p className="mt-2 max-w-[40rem] border-l-2 border-saffron bg-butter/40 px-5 py-4 text-[0.95rem]">
                  {onRequest
                    ? "Nothing is payable now. Our team reviews your request and sends you a quote by email; you can accept it and pay securely online."
                    : "Your appointment date and time are not fixed yet. After payment, the Vaastava team reviews your booking and contacts you to schedule it."}
                </p>

                <StepNav onBack={() => goStep(rule === "hidden" ? "details" : "documents")} backDisabled={busy}>
                  {onRequest ? (
                    <button type="button" className="btn btn-bronze min-h-14 px-8" onClick={submitRequest} disabled={busy}>
                      {saving ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Send aria-hidden className="size-4" strokeWidth={1.6} />}
                      <span>{saving ? "Sending…" : "Submit request"}</span>
                    </button>
                  ) : (
                    <button type="button" className="btn btn-bronze min-h-14 px-8" onClick={startPayment} disabled={busy}>
                      {paying ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Lock aria-hidden className="size-4" strokeWidth={1.6} />}
                      <span>{paying ? "Opening secure payment…" : `Pay ${inr(draft.booking.amount!.amountInr)}`}</span>
                    </button>
                  )}
                </StepNav>
                {!onRequest && (
                  <>
                    <p className="t-small mt-6 max-w-[34rem] text-ink-muted">
                      Payments are processed by Razorpay (UPI, cards, net banking, wallets). Vaastava never sees your card or bank details.
                    </p>
                    <InternationalPay reference={draft.booking.reference} token={draft.token} disabled={busy} />
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </Page>
  );
}

/** Renders one CRM-configured question in the site's form style. */
function DynamicField({ field: f, value, onChange, error }: { field: FormField; value: string; onChange: (v: string) => void; error?: string }) {
  const id = `form-${f.key}`;
  if (f.type === "text" || f.type === "date" || f.type === "number")
    return (
      <Field
        id={id}
        label={f.label}
        type={f.type === "number" ? "text" : f.type}
        inputMode={f.type === "number" ? "decimal" : undefined}
        required={f.required}
        value={value}
        error={error}
        hint={f.help}
        maxLength={f.type === "text" ? (f.maxLength ?? 200) : undefined}
        max={f.type === "date" && f.past ? todayIstDate() : undefined}
        onChange={onChange}
      />
    );
  const describedBy = error ? `b-${id}-err` : f.help ? `b-${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={`b-${id}`} className="t-label text-ink-muted">
        {f.label} {f.required ? <span aria-hidden className="text-bronze-ink">*</span> : <span className="normal-case tracking-normal text-ink-faint">(optional)</span>}
      </label>
      {f.type === "select" ? (
        <select id={`b-${id}`} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={describedBy} required={f.required} className="field">
          <option value="">Choose…</option>
          {f.options?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : (
        <textarea
          id={`b-${id}`}
          rows={4}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          maxLength={f.maxLength ?? 2000}
          required={f.required}
          className="field resize-y"
        />
      )}
      {error ? (
        <p id={`b-${id}-err`} className="mt-2 text-sm text-error">
          {error}
        </p>
      ) : (
        f.help && (
          <p id={`b-${id}-hint`} className="t-small mt-2 text-ink-muted">
            {f.help}
          </p>
        )
      )}
    </div>
  );
}
