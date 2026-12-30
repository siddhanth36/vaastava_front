import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Lock } from "lucide-react";
import { Page } from "../components/layout/Page";
import { PageHero } from "../components/layout/PageHero";
import { useApp } from "../components/layout/AppContext";
import { portal } from "../lib/portal/api";
import { site } from "../data/site";

/** /login — the client's personal dashboard sign-in (details arrive by email once an appointment is confirmed). */
export default function ClientLogin() {
  const { go } = useApp();
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Already signed in → straight to the dashboard.
  useEffect(() => {
    portal.me().then((m) => go(m.mustChangePassword ? "/client/change-password" : "/client/dashboard"), () => {});
  }, [go]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await portal.login(username.trim(), password);
      go(r.mustChangePassword ? "/client/change-password" : "/client/dashboard");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };
  const forgot = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      setNotice((await portal.forgot(identifier.trim())).message);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page title="Client login" description="Sign in to your Vaastava client dashboard." path="/login">
      <meta name="robots" content="noindex, nofollow" />
      <PageHero
        label="Client dashboard"
        title={
          <>
            Welcome <em className="text-terracotta">back.</em>
          </>
        }
        intro="Your appointments, follow-ups, payments and session transcripts — in one private place."
      />
      <section className="section-y bg-ivory pt-12">
        <div className="shell grid max-w-[64rem] gap-12 md:grid-cols-[minmax(0,26rem)_1fr] md:gap-20">
          {mode === "login" ? (
            <form onSubmit={submit} className="grid content-start gap-6" noValidate>
              <div>
                <label htmlFor="cl-user" className="t-label text-ink-muted">Username</label>
                <input id="cl-user" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} required className="field" />
              </div>
              <div>
                <label htmlFor="cl-pass" className="t-label text-ink-muted">Password</label>
                <input id="cl-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required className="field" />
              </div>
              {error && <p role="alert" className="text-sm text-error">{error}</p>}
              <div className="flex flex-wrap items-center gap-6">
                <button type="submit" className="btn btn-bronze" disabled={busy || !username || !password}>
                  <span>{busy ? "Signing in…" : "Sign in"}</span>
                  {busy && <Loader2 aria-hidden className="size-4 animate-spin" />}
                </button>
                <button type="button" className="t-label link-u text-ink-muted" onClick={() => (setMode("forgot"), setError(null))}>
                  Forgot password?
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={forgot} className="grid content-start gap-6" noValidate>
              <p className="text-ink-soft">Enter your username or the mobile number you booked with. We will send new sign-in details to your registered email address.</p>
              <div>
                <label htmlFor="cl-id" className="t-label text-ink-muted">Username or mobile number</label>
                <input id="cl-id" value={identifier} onChange={(e) => setIdentifier(e.target.value)} autoComplete="username" required className="field" />
              </div>
              {notice && <p role="status" className="text-sm text-burgundy">{notice}</p>}
              {error && <p role="alert" className="text-sm text-error">{error}</p>}
              <div className="flex flex-wrap items-center gap-6">
                <button type="submit" className="btn btn-solid" disabled={busy || identifier.trim().length < 3}>
                  <span>{busy ? "Sending…" : "Send new details"}</span>
                </button>
                <button type="button" className="t-label link-u text-ink-muted" onClick={() => (setMode("login"), setError(null), setNotice(null))}>
                  Back to sign in
                </button>
              </div>
            </form>
          )}
          <aside className="border-t border-charcoal/15 pt-8 text-ink-soft md:border-l md:border-t-0 md:pl-12 md:pt-0">
            <Lock aria-hidden className="size-5 text-saffron" />
            <p className="mt-4">Your sign-in details are sent to your registered email address once our team confirms your first appointment. On your first visit you will be asked to choose your own password.</p>
            <p className="t-small mt-6 text-ink-muted">
              Need help? Call{" "}
              <a href={site.phoneHref} className="link-u text-burgundy">
                {site.phone}
              </a>
            </p>
          </aside>
        </div>
      </section>
    </Page>
  );
}
