import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { Page } from "../components/layout/Page";
import { PageHero } from "../components/layout/PageHero";
import { useApp } from "../components/layout/AppContext";
import { portal } from "../lib/portal/api";

/** /client/change-password — required after signing in with the one-time password; available any time after. */
export default function ClientChangePassword() {
  const { go } = useApp();
  const [me, setMe] = useState<{ name: string; mustChangePassword: boolean } | null>(null);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    portal.me().then(setMe, () => go("/login"));
  }, [go]);

  const mismatch = confirm.length > 0 && confirm !== next;
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (next !== confirm) return;
    setBusy(true);
    setError(null);
    try {
      await portal.changePassword(current, next);
      go("/client/dashboard");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <Page title="Choose your password" description="Set the password for your Vaastava client dashboard." path="/client/change-password">
      <meta name="robots" content="noindex, nofollow" />
      <PageHero
        label="Client dashboard"
        // Static: the title is split into words by the reveal animation and must not change after mount.
        title={
          <>
            Your <em className="text-terracotta">password.</em>
          </>
        }
        intro={me?.mustChangePassword ? `Namaste ${me.name.split(/\s+/)[0]}. For your security, replace the temporary password from your email with one only you know.` : "Use a password you do not use anywhere else."}
      />
      <section className="section-y bg-ivory pt-12">
        <div className="shell max-w-[30rem]">
          {!me ? (
            <Loader2 aria-label="Loading" className="size-6 animate-spin text-ink-muted" />
          ) : (
            <form onSubmit={submit} className="grid gap-6" noValidate>
              <div>
                <label htmlFor="cp-cur" className="t-label text-ink-muted">{me.mustChangePassword ? "Temporary password (from your email)" : "Current password"}</label>
                <input id="cp-cur" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" className="field" />
              </div>
              <div>
                <label htmlFor="cp-new" className="t-label text-ink-muted">New password</label>
                <input id="cp-new" type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" aria-describedby="cp-rule" className="field" />
                <p id="cp-rule" className="t-small mt-2 text-ink-muted">At least 12 characters. A short phrase is easiest to remember.</p>
              </div>
              <div>
                <label htmlFor="cp-conf" className="t-label text-ink-muted">Confirm new password</label>
                <input id="cp-conf" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" aria-invalid={mismatch} className="field" />
                {mismatch && <p className="t-small mt-2 text-error">The passwords do not match.</p>}
              </div>
              {error && <p role="alert" className="text-sm text-error">{error}</p>}
              <button type="submit" className="btn btn-bronze justify-self-start" disabled={busy || !current || next.length < 12 || next !== confirm}>
                <span>{busy ? "Saving…" : "Save password"}</span>
              </button>
            </form>
          )}
        </div>
      </section>
    </Page>
  );
}
