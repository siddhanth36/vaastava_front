/** Loads Razorpay Checkout on demand — only on the payment step, never on page load. */
const SRC = "https://checkout.razorpay.com/v1/checkout.js";

export type RazorpaySuccess = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
export type RazorpayFailure = { error: { code?: string; description?: string; reason?: string; metadata?: { payment_id?: string; order_id?: string } } };

type Instance = { open(): void; on(event: "payment.failed", cb: (r: RazorpayFailure) => void): void; close(): void };
type Ctor = new (options: Record<string, unknown>) => Instance;

declare global {
  interface Window {
    Razorpay?: Ctor;
  }
}

let loading: Promise<Ctor> | null = null;

export function loadRazorpay(): Promise<Ctor> {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  loading ??= new Promise<Ctor>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SRC;
    s.async = true;
    s.onload = () => (window.Razorpay ? resolve(window.Razorpay) : reject(new Error("Razorpay unavailable")));
    s.onerror = () => {
      loading = null;
      s.remove();
      reject(new Error("Could not load the payment window. Check your connection or disable content blockers, then try again."));
    };
    document.head.appendChild(s);
  });
  return loading;
}
