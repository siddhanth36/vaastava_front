import { useEffect, useState, type ReactNode } from "react";
import { Globe2, Loader2 } from "lucide-react";
import { useApp } from "../../components/layout/AppContext";
import { site } from "../../data/site";
import { api, ApiError } from "./api";
import { loadRazorpay, type RazorpayFailure, type RazorpaySuccess } from "./razorpay";

export type Notice = { tone: "error" | "info"; text: ReactNode } | null;

/**
 * Razorpay checkout for a booking, exactly as in the Vastu flow: the order (and its amount) comes from the server,
 * success is confirmed server-side (signature + Razorpay fetch, or the webhook), and the browser's callback is never trusted.
 */
export function useCheckout(setNotice: (n: Notice) => void) {
  const { go, lockScroll } = useApp();
  const [busy, setBusy] = useState(false);

  const verify = async (reference: string, token: string, resp: RazorpaySuccess) => {
    setNotice({ tone: "info", text: "Payment received — confirming with the bank…" });
    try {
      await api.verify({ reference, ...resp }, token);
      go(`/book/confirmation/${reference}`);
    } catch (err) {
      const e = err as ApiError;
      if (e.status === 0 || e.status >= 500) {
        // Network trouble after paying: the webhook settles the booking; the confirmation page re-checks.
        go(`/book/confirmation/${reference}`);
        return;
      }
      setBusy(false);
      setNotice({
        tone: "error",
        text: (
          <>
            {e.message} Your reference is <strong className="font-mono">{reference}</strong>. Call{" "}
            <a className="link-u" href={site.phoneHref}>
              {site.phone}
            </a>{" "}
            if money was deducted.
          </>
        ),
      });
    }
  };

  /**
   * Resolves with the API error (e.g. DOCUMENT/FLOOR_PLAN_REQUIRED) so the caller can react; null otherwise.
   * `shownPaise` is the fee the customer is looking at. The server always charges the current database price; if that
   * changed since the page loaded, checkout is not opened and `onPriceChanged` lets the page show the new fee first.
   */
  const pay = async (reference: string, token: string, opts: { shownPaise?: number; onPriceChanged?: (paise: number) => void } = {}): Promise<ApiError | null> => {
    setBusy(true);
    setNotice(null);
    try {
      const order = await api.createOrder(reference, token);
      if (opts.shownPaise !== undefined && order.amount !== opts.shownPaise) {
        setBusy(false);
        opts.onPriceChanged?.(order.amount);
        setNotice({ tone: "info", text: `The fee for this consultation has been updated to ₹${(order.amount / 100).toLocaleString("en-IN")}. Please review the amount below, then pay.` });
        return null;
      }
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
          void verify(reference, token, resp);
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
              void api.checkoutEvent({ reference, orderId: order.orderId, type: "dismissed" }, token);
              setNotice({ tone: "info", text: "Payment cancelled. Nothing has been charged — your details are saved, so you can pay whenever you’re ready." });
            }
          },
        },
      });
      rzp.on("payment.failed", (r) => {
        failure = r.error;
        void api.checkoutEvent(
          { reference, orderId: order.orderId, type: "failed", paymentId: r.error.metadata?.payment_id, code: r.error.code, description: r.error.description },
          token,
        );
      });
      lockScroll(true);
      rzp.open();
      return null;
    } catch (err) {
      lockScroll(false);
      setBusy(false);
      const e = err as ApiError;
      setNotice({ tone: "error", text: e.message });
      return e;
    }
  };

  return { pay, busy, setBusy };
}

/**
 * "Paying from outside India?" — Stripe Checkout (hosted page). Rendered only when the server offers Stripe for this
 * booking (enabled, configured, and the customer's phone is not +91). The amount is set on the server; the redirect
 * back is re-checked with Stripe and the signed webhook before the booking is marked paid.
 */
export function InternationalPay({ reference, token, disabled, prepare }: { reference: string; token: string; disabled?: boolean; prepare?: () => Promise<unknown> }) {
  const [offered, setOffered] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api.paymentOptions(reference, token).then((o) => setOffered(o.stripe), () => setOffered(false));
  }, [reference, token]);
  if (!offered) return null;
  const go = async () => {
    setBusy(true);
    setError(null);
    try {
      await prepare?.();
      window.location.assign((await api.stripeSession(reference, token)).url);
    } catch (e) {
      setBusy(false);
      setError((e as ApiError).message);
    }
  };
  return (
    <div className="mt-6 max-w-[34rem] border-l-2 border-pink/60 pl-5">
      <p className="t-small text-ink-muted">Paying from outside India? Pay by international card on Stripe’s secure checkout.</p>
      <button type="button" className="btn btn-ghost mt-3" onClick={go} disabled={busy || disabled}>
        {busy ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Globe2 aria-hidden className="size-4" strokeWidth={1.6} />}
        <span>{busy ? "Opening Stripe…" : "Pay by international card"}</span>
      </button>
      {error && <p role="alert" className="t-small mt-2 text-error">{error}</p>}
    </div>
  );
}
