import { ApiError } from "../booking/api";

/**
 * Client dashboard API (/api/client). The session is an httpOnly cookie set by the server — nothing is kept in
 * localStorage. `credentials: "include"` lets it work when the API runs on its own subdomain (same site).
 * Writes carry X-Requested-With, which the server requires (a cross-site form cannot set it).
 */
const BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
const NETWORK = "We couldn’t reach Vaastava. Check your connection and try again.";

async function call<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(BASE + "/api/client" + path, {
      method,
      credentials: "include",
      headers: { Accept: "application/json", ...(method === "POST" ? { "Content-Type": "application/json", "X-Requested-With": "vaastava-client" } : {}) },
      body: method === "POST" ? JSON.stringify(body ?? {}) : undefined,
    });
  } catch {
    throw new ApiError(0, "NETWORK", NETWORK);
  }
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, json?.error?.code ?? `HTTP_${res.status}`, json?.error?.message ?? NETWORK, json?.error?.fields ?? {});
  return json as T;
}

export type Policy = { allowed: boolean; remaining: number; reason: string | null };
export type Appointment = {
  id: string;
  reference: string;
  service_name: string | null;
  category_name: string | null;
  starts_at: string;
  ends_at: string;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
  booking_reference: string | null;
  booking_payment_status: string | null;
  consultant_name: string;
  customer_message: string | null;
  reschedule: Policy;
};
export type FollowUp = {
  id: string;
  type_label: string;
  due_at: string;
  duration_minutes: number;
  status: string;
  amount_paise: number | null;
  payment_status: "NOT_REQUIRED" | "UNPAID" | "PAID" | "REFUNDED";
  paid_at: string | null;
  customer_message: string | null;
  booking_reference: string | null;
  service_name: string | null;
};
export type Awaiting = { reference: string; service_name: string; category_name: string; paid_at: string };
export type Payment = {
  id: string;
  amount_paise: number;
  refunded_amount_paise: number;
  status: string;
  method: string | null;
  paid_at: string | null;
  created_at: string;
  kind: "CONSULTATION" | "FOLLOW_UP";
  booking_reference: string | null;
  description: string;
  follow_up_at: string | null;
};
export type Transcript = { id: string; consultation_at: string; service_name: string; published_at: string; version: number; text: string };
export type Dashboard = { name: string; upcoming: Appointment | null; nextFollowUp: FollowUp | null; outstanding: FollowUp[]; awaitingScheduling: Awaiting[] };
export type Order = { keyId: string; orderId: string; amount: number; currency: string; prefill: { name: string; email: string; contact: string }; description: string };

export const portal = {
  login: (username: string, password: string) => call<{ mustChangePassword: boolean }>("POST", "/auth/login", { username, password }),
  logout: () => call<{ ok: true }>("POST", "/auth/logout"),
  me: () => call<{ name: string; username: string; mustChangePassword: boolean }>("GET", "/auth/me"),
  changePassword: (currentPassword: string, newPassword: string) => call<{ ok: true }>("POST", "/auth/change-password", { currentPassword, newPassword }),
  forgot: (identifier: string) => call<{ ok: true; message: string }>("POST", "/auth/forgot", { identifier }),
  dashboard: () => call<Dashboard>("GET", "/dashboard"),
  appointments: () => call<{ appointments: Appointment[]; awaitingScheduling: Awaiting[] }>("GET", "/appointments"),
  slots: (id: string, date: string) => call<{ slots: string[] }>("POST", `/appointments/${id}/slots`, { date }).then((r) => r.slots),
  reschedule: (id: string, startsAt: string) => call<{ appointment: Appointment }>("POST", `/appointments/${id}/reschedule`, { startsAt }),
  followUps: () => call<{ followUps: FollowUp[]; payments: boolean }>("GET", "/follow-ups"),
  payFollowUp: (id: string) => call<Order>("POST", `/follow-ups/${id}/pay`),
  verifyFollowUp: (id: string, r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) =>
    call<{ result: string; followUp: FollowUp | null }>("POST", `/follow-ups/${id}/verify`, r),
  payments: () => call<{ payments: Payment[] }>("GET", "/payments").then((r) => r.payments),
  transcripts: () => call<{ transcripts: Transcript[] }>("GET", "/transcripts").then((r) => r.transcripts),
};

const IST = "Asia/Kolkata";
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { timeZone: IST, weekday: "short", day: "numeric", month: "long", year: "numeric" });
export const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { timeZone: IST, hour: "numeric", minute: "2-digit" });
export const rupees = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
