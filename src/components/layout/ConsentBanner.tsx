import { useEffect, useRef, useState } from "react";
import { getConsent, needsConsentDecision, setConsent } from "../../lib/booking/attribution";

export const OPEN_CONSENT_EVENT = "vaastava:open-consent";

/**
 * Analytics consent. Nothing is tracked across visits until the visitor chooses "Allow analytics".
 * Re-opened from the footer ("Privacy choices").
 */
export function ConsentBanner() {
  const [open, setOpen] = useState(false);
  const allow = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Shown after the preloader so it never competes with the first paint.
    const t = setTimeout(() => setOpen(needsConsentDecision()), 1800);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => {
      clearTimeout(t);
      window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
    };
  }, []);
  useEffect(() => {
    if (open && !needsConsentDecision()) allow.current?.focus();
  }, [open]);

  if (!open) return null;
  const current = getConsent();
  const choose = (v: boolean) => {
    setConsent(v);
    setOpen(false);
  };
  const gpc = Boolean((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl);

  return (
    <section
      role="region"
      aria-label="Privacy choices"
      className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-md rounded-xl border border-saffron/30 bg-burgundy/95 p-4 text-ivory shadow-[0_24px_60px_-28px_rgba(0,0,0,0.7)] backdrop-blur-sm sm:inset-x-auto sm:left-5 sm:bottom-5"
    >
      <p className="text-[0.95rem] font-medium">May we count your visit?</p>
      <details className="t-small mt-1 text-ivory/70">
        <summary className="cursor-pointer text-ivory/80">Anonymous, first-party analytics only. Details</summary>
        <p className="mt-2">
          With your permission, Vaastava’s own analytics records anonymously how visitors find us — for example, which search or advert brought you here.
          No advertising cookies, no third-party trackers, no personal details.
        </p>
        <p className="mt-2">Either way, if you book a consultation, the page and campaign link that brought you are noted with your booking.</p>
      </details>
      {gpc && <p className="t-small mt-2 font-semibold">Your browser sends a Global Privacy Control signal, so analytics stays off.</p>}
      {current !== "unset" && !gpc && (
        <p className="t-small mt-2">Current choice: analytics {current === "granted" ? "allowed" : "not allowed"}.</p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {!gpc && (
          <button ref={allow} type="button" className="btn btn-ivory min-h-10 px-4 text-sm" onClick={() => choose(true)}>
            <span>Allow analytics</span>
          </button>
        )}
        <button type="button" className="btn btn-ghost min-h-10 px-4 text-sm text-ivory" onClick={() => choose(false)}>
          <span>Only essential</span>
        </button>
      </div>
    </section>
  );
}
