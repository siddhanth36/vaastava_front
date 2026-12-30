/**
 * Client for the Vaastava booking API (backend/). In development Vite proxies /api to the
 * backend; in production set VITE_API_BASE_URL (e.g. https://api.vaastava.com) or serve /api
 * from the same origin.
 */
const BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

export type FloorPlanRule = "required" | "optional" | "hidden";
export type Price = { amountInr: number; amountPaise: number; currency: "INR" };
export type PricingType = "FIXED" | "ON_REQUEST";
export type CatalogueKind = "vastu" | "general";
/** A configurable question (CRM → Services). The server re-validates every answer. */
export type FormField = {
  key: string;
  label: string;
  type: "text" | "textarea" | "date" | "select" | "number";
  required: boolean;
  help?: string;
  options?: string[];
  maxLength?: number;
  past?: boolean;
};
export type Service = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  floorPlan: FloorPlanRule;
  /** FIXED with price null = fee not published yet. ON_REQUEST = quoted individually (price always null). */
  pricingType: PricingType;
  price: Price | null;
  durationMinutes: number;
  formFields: FormField[];
  document: { label: string | null; hint: string | null };
};
export type Category = { slug: string; name: string; description: string | null; unavailableMessage: string | null; catalogue: CatalogueKind; services: Service[] };

export type BookingSummary = {
  reference: string;
  fullName: string;
  category: string;
  service: string;
  floorPlan: FloorPlanRule;
  /** null until an on-request booking has been quoted. */
  amount: { amountPaise: number; amountInr: number; currency: string } | null;
  pricingType: PricingType;
  /** Upload wording for general consultations; null = Vastu floor plan. */
  documentLabel: string | null;
  quote: { message: string | null; quotedAt: string; acceptedAt: string | null; declinedAt: string | null } | null;
  bookingStatus: "DRAFT" | "QUOTE_REQUESTED" | "QUOTE_SENT" | "PENDING_PAYMENT" | "PAYMENT_FAILED" | "AWAITING_ADMIN_SCHEDULING" | "SCHEDULED" | "COMPLETED" | "CANCELLED";
  paymentStatus: "CREATED" | "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  documents: { id: string; filename: string; mimeType: string; sizeBytes: number; uploadedAt: string }[];
  createdAt: string;
  paidAt: string | null;
  /** The scheduled appointment (null until the team schedules it). */
  appointment: {
    startsAt: string;
    endsAt: string;
    consultant: string;
    status: string;
    reschedule: { allowed: boolean; remaining: number; limit: number; noticeHours: number; reason: string | null };
  } | null;
};

/** How the customer proves ownership: the booking tab's token, a signed link, or the email / mobile number used to book. */
export type BookingAuth = { token?: string; linkToken?: string; contact?: { email?: string; phone?: string } };

export type OrderResponse = {
  keyId: string;
  orderId: string;
  amount: number;
  currency: string;
  reference: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
};

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

const NETWORK_MESSAGE = "We couldn’t reach Vaastava’s booking service. Check your connection and try again.";

async function request<T>(method: string, path: string, body?: unknown, token?: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { "X-Booking-Token": token } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "NETWORK", NETWORK_MESSAGE);
  }
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const e = json?.error;
    throw new ApiError(res.status, e?.code ?? "HTTP_" + res.status, e?.message ?? NETWORK_MESSAGE, e?.fields ?? {});
  }
  return json as T;
}

export const api = {
  catalogue: (kind: CatalogueKind = "vastu") => request<{ categories: Category[] }>("GET", `/api/services?catalogue=${kind}`).then((r) => r.categories),
  createBooking: (body: unknown) => request<{ booking: BookingSummary; accessToken: string }>("POST", "/api/bookings", body),
  getBooking: (reference: string, token: string) =>
    request<{ booking: BookingSummary }>("GET", `/api/bookings/reference/${encodeURIComponent(reference)}`, undefined, token).then((r) => r.booking),
  lookup: (reference: string, contact: { email?: string; phone?: string }) => request<{ booking: BookingSummary }>("POST", "/api/bookings/lookup", { reference, ...contact }).then((r) => r.booking),
  rescheduleSlots: (reference: string, auth: BookingAuth, date: string) =>
    request<{ date: string; slots: string[] }>("POST", `/api/bookings/${encodeURIComponent(reference)}/reschedule/slots`, { ...auth.contact, linkToken: auth.linkToken, date }, auth.token),
  reschedule: (reference: string, auth: BookingAuth, startsAt: string) =>
    request<{ booking: BookingSummary }>("POST", `/api/bookings/${encodeURIComponent(reference)}/reschedule`, { ...auth.contact, linkToken: auth.linkToken, startsAt }, auth.token).then((r) => r.booking),
  /** Signed "Reschedule appointment" link (sent in the body, never in an API URL). */
  manage: (token: string) => request<{ booking: BookingSummary }>("POST", "/api/bookings/manage", { token }).then((r) => r.booking),
  /** Private transcript link (legacy): one sent version of the customer's own transcript. */
  transcript: (token: string) => request<{ firstName: string; consultationDate: string; transcript: string }>("POST", "/api/transcripts/view", { token }),
  removeDocument: (reference: string, token: string, id: string) =>
    request<{ booking: BookingSummary }>("DELETE", `/api/bookings/${reference}/documents/${id}`, undefined, token).then((r) => r.booking),
  createOrder: (reference: string, token: string) => request<OrderResponse>("POST", "/api/payments/create-order", { reference }, token),
  verify: (body: { reference: string; razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }, token: string) =>
    request<{ result: string; booking: BookingSummary }>("POST", "/api/payments/verify", body, token),
  requestQuote: (reference: string, token: string) =>
    request<{ booking: BookingSummary }>("POST", `/api/bookings/${encodeURIComponent(reference)}/request-quote`, {}, token).then((r) => r.booking),
  acceptQuote: (reference: string, token: string) =>
    request<{ booking: BookingSummary }>("POST", `/api/bookings/${encodeURIComponent(reference)}/quote/accept`, {}, token).then((r) => r.booking),
  declineQuote: (reference: string, token: string, reason?: string) =>
    request<{ booking: BookingSummary }>("POST", `/api/bookings/${encodeURIComponent(reference)}/quote/decline`, { reason }, token).then((r) => r.booking),
  checkoutEvent: (body: { reference: string; orderId: string; type: "dismissed" | "failed"; paymentId?: string; code?: string; description?: string }, token: string) =>
    request<{ ok: true }>("POST", "/api/payments/checkout-event", body, token).catch(() => undefined),
  /** Which providers this booking may use (Stripe only for customers outside India, and only when enabled). */
  paymentOptions: (reference: string, token: string) =>
    request<{ razorpay: boolean; stripe: boolean }>("GET", `/api/payments/options?reference=${encodeURIComponent(reference)}`, undefined, token),
  stripeSession: (reference: string, token: string) => request<{ url: string }>("POST", "/api/payments/stripe/create-session", { reference }, token),
  stripeVerify: (reference: string, sessionId: string, token: string) =>
    request<{ result: string; booking: BookingSummary }>("POST", "/api/payments/stripe/verify", { reference, sessionId }, token),
  testimonials: () => request<{ testimonials: Testimonial[] }>("GET", "/api/testimonials").then((r) => r.testimonials),
  priceList: () => request<PriceList>("GET", "/api/price-list"),
};

export type Testimonial = { id: string; customerName: string; body: string; serviceCategory: string | null };
/** Informational packages (CRM → Website → Price list). Never what a booking is charged. */
export type PriceList = { min: number; max: number; step: number; tiers: { id: string; name: string; priceInr: number; features: string[] }[] };

/** Upload with progress (fetch cannot report upload progress, XHR can). */
export function uploadDocument(
  reference: string,
  token: string,
  file: File,
  onProgress: (fraction: number) => void,
  signal?: AbortSignal,
): Promise<BookingSummary> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${BASE}/api/bookings/${encodeURIComponent(reference)}/documents`);
    xhr.setRequestHeader("X-Booking-Token", token);
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      const json = xhr.response;
      if (xhr.status >= 200 && xhr.status < 300) resolve(json.booking);
      else reject(new ApiError(xhr.status, json?.error?.code ?? "UPLOAD_FAILED", json?.error?.message ?? "The upload failed. Please try again."));
    };
    xhr.onerror = () => reject(new ApiError(0, "NETWORK", "The upload was interrupted. Check your connection and try again."));
    xhr.onabort = () => reject(new ApiError(0, "ABORTED", "Upload cancelled."));
    signal?.addEventListener("abort", () => xhr.abort());
    const form = new FormData();
    form.append("file", file);
    xhr.send(form);
  });
}

/** Booking access tokens live in sessionStorage for this tab only. */
const TOKEN_KEY = (ref: string) => `vaastava:booking:${ref}`;
export const bookingToken = {
  get(ref: string) {
    try {
      return sessionStorage.getItem(TOKEN_KEY(ref)) ?? undefined;
    } catch {
      return undefined;
    }
  },
  set(ref: string, token: string) {
    try {
      sessionStorage.setItem(TOKEN_KEY(ref), token);
    } catch {
      /* private mode: confirmation falls back to reference + email lookup */
    }
  },
};

const cataloguePromises: Partial<Record<CatalogueKind, Promise<Category[]>>> = {};
/** Shared, cached catalogue request (prices are re-checked by the server at payment). Default: the Vastu booking catalogue. */
export function loadCatalogue(kind: CatalogueKind = "vastu"): Promise<Category[]> {
  cataloguePromises[kind] ??= api.catalogue(kind).catch((e) => {
    delete cataloguePromises[kind];
    throw e;
  });
  return cataloguePromises[kind];
}
