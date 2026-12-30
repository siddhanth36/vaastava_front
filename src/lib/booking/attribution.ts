/**
 * First-party marketing attribution with consent.
 *
 *  • Always (functional, this visit only): the landing page, referrer and campaign tags of the current visit are
 *    kept in sessionStorage and sent WITH a booking, so the booking records how it was made. Nothing is sent
 *    to the server unless the visitor books.
 *  • Only after "Allow analytics": a random visitor id (localStorage) and session id (sessionStorage) are
 *    created, the first touch is remembered across visits, and anonymous visit / form-start events are sent to
 *    Vaastava's own API. No third-party trackers, no advertising cookies, no personal data.
 *  • Global Privacy Control is honoured as a refusal.
 */
const BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

export type Touch = {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  utmId?: string;
  campaignId?: string;
  adsetId?: string;
  adId?: string;
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  fbclid?: string;
  msclkid?: string;
  referrer?: string;
  landingPage?: string;
  at?: string;
};

export type Consent = "granted" | "denied" | "unset";

const KEY = {
  consent: "vaastava:analytics-consent",
  first: "vaastava:first-touch",
  visitor: "vaastava:visitor-id",
  visit: "vaastava:visit",
  session: "vaastava:session",
  formStarted: "vaastava:form-started",
  viewed: "vaastava:consultation-viewed",
};
const SESSION_IDLE_MS = 30 * 60_000;
export const CONSENT_EVENT = "vaastava:consent-changed";

const store = (s: "local" | "session") => (s === "local" ? localStorage : sessionStorage);
function get<T>(s: "local" | "session", key: string): T | undefined {
  try {
    const v = store(s).getItem(key);
    return v ? (JSON.parse(v) as T) : undefined;
  } catch {
    return undefined;
  }
}
function set(s: "local" | "session", key: string, v: unknown) {
  try {
    store(s).setItem(key, JSON.stringify(v));
  } catch {
    /* storage unavailable — attribution is best-effort */
  }
}
function del(s: "local" | "session", key: string) {
  try {
    store(s).removeItem(key);
  } catch {
    /* ignore */
  }
}

const gpc = () => Boolean((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl);

export function getConsent(): Consent {
  if (gpc()) return "denied";
  const c = get<{ analytics: boolean }>("local", KEY.consent);
  return c ? (c.analytics ? "granted" : "denied") : "unset";
}
/** True when the banner should be shown (no decision yet and no browser-level refusal). */
export const needsConsentDecision = () => getConsent() === "unset";

function touchFromLocation(): Touch {
  const q = new URLSearchParams(location.search);
  const p = (...names: string[]) => {
    for (const n of names) {
      const v = q.get(n)?.trim();
      if (v) return v.slice(0, 300);
    }
    return undefined;
  };
  const ref = document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : undefined;
  return {
    utmSource: p("utm_source"),
    utmMedium: p("utm_medium"),
    utmCampaign: p("utm_campaign"),
    utmContent: p("utm_content"),
    utmTerm: p("utm_term"),
    utmId: p("utm_id"),
    // Google auto-tagging adds gad_campaignid; ValueTrack / Meta URL parameters use the others.
    campaignId: p("gad_campaignid", "campaign_id", "campaignid", "utm_id"),
    adsetId: p("adset_id", "adgroupid", "ad_group_id"),
    adId: p("ad_id", "creative"),
    gclid: p("gclid"),
    gbraid: p("gbraid"),
    wbraid: p("wbraid"),
    fbclid: p("fbclid"),
    msclkid: p("msclkid"),
    referrer: ref,
    // Path only: query strings can carry personal data.
    landingPage: location.pathname,
    at: new Date().toISOString(),
  };
}
const hasCampaign = (t: Touch) => Boolean(t.utmSource || t.utmMedium || t.utmCampaign || t.gclid || t.gbraid || t.wbraid || t.fbclid || t.msclkid);
const campaignKey = (t: Touch | undefined) =>
  t ? [t.utmSource, t.utmMedium, t.utmCampaign, t.utmContent, t.campaignId, t.gclid, t.gbraid, t.wbraid, t.fbclid, t.msclkid].join("|") : "";
const uuid = () =>
  crypto.randomUUID?.() ??
  "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0]! & (15 >> (Number(c) / 4)))).toString(16));

function post(path: string, body: unknown) {
  void fetch(BASE + path, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => {});
}

/** Starts (or continues) an analytics session for a consented visitor. */
function startTracking(visit: Touch, forceNewSession: boolean) {
  let visitorId = get<string>("local", KEY.visitor);
  if (!visitorId) {
    visitorId = uuid();
    set("local", KEY.visitor, visitorId);
  }
  if (!get<Touch>("local", KEY.first)) set("local", KEY.first, visit);
  const s = get<{ id: string; last: number }>("session", KEY.session);
  const now = Date.now();
  if (!s || forceNewSession || now - s.last > SESSION_IDLE_MS) {
    const id = uuid();
    set("session", KEY.session, { id, last: now });
    del("session", KEY.formStarted);
    post("/api/analytics/session", { consent: true, visitorId, sessionId: id, touch: visit });
  } else set("session", KEY.session, { ...s, last: now });
}

/** Call once on app start. */
export function captureAttribution() {
  const touch = touchFromLocation();
  const prev = get<Touch>("session", KEY.visit);
  // This visit's touch: the landing of this tab, replaced when a DIFFERENT campaign link is followed
  // (a reload of the same campaign URL is the same visit).
  const newCampaign = hasCampaign(touch) && campaignKey(touch) !== campaignKey(prev);
  if (!prev || newCampaign) set("session", KEY.visit, touch);
  const consent = getConsent();
  if (consent === "granted") startTracking(get<Touch>("session", KEY.visit) ?? touch, newCampaign && Boolean(prev));
  else if (consent === "denied") forgetVisitor();
  else del("local", KEY.first); // no cross-visit memory before a decision (also clears pre-consent data from older versions)
}

function forgetVisitor() {
  del("local", KEY.first);
  del("local", KEY.visitor);
  del("session", KEY.session);
  del("session", KEY.formStarted);
  del("session", KEY.viewed);
}

export function setConsent(analytics: boolean) {
  set("local", KEY.consent, { analytics, at: new Date().toISOString(), v: 1 });
  if (analytics) startTracking(get<Touch>("session", KEY.visit) ?? touchFromLocation(), false);
  else forgetVisitor();
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT));
}

/** A consultation page was viewed (once per session; consented visitors only). */
export function trackConsultationViewed() {
  if (getConsent() !== "granted" || get<boolean>("session", KEY.viewed)) return;
  // ponytail: fixed delay so the session record (sent on app start) lands first; the server ignores events for unknown sessions.
  setTimeout(() => {
    const s = get<{ id: string }>("session", KEY.session);
    const visitorId = get<string>("local", KEY.visitor);
    if (!s || !visitorId || get<boolean>("session", KEY.viewed)) return;
    set("session", KEY.viewed, true);
    post("/api/analytics/event", { consent: true, visitorId, sessionId: s.id, event: "CONSULTATION_VIEWED", path: location.pathname });
  }, 1500);
}

/** The consultation form was started (once per session and category; consented visitors only). */
export function trackFormStarted(category: string) {
  if (getConsent() !== "granted") return;
  const s = get<{ id: string; last: number }>("session", KEY.session);
  const visitorId = get<string>("local", KEY.visitor);
  if (!s || !visitorId) return;
  const done = get<string[]>("session", KEY.formStarted) ?? [];
  if (done.includes(category)) return;
  set("session", KEY.formStarted, [...done, category]);
  post("/api/analytics/event", { consent: true, visitorId, sessionId: s.id, event: "FORM_STARTED", category, path: location.pathname });
}

/** Attribution sent with a booking. Ids and the cross-visit first touch only with consent. */
export function getAttribution() {
  const visit = get<Touch>("session", KEY.visit) ?? {};
  const { at: _at, ...current } = visit;
  const consent = getConsent() === "granted";
  return {
    ...current,
    analyticsConsent: consent,
    ...(consent
      ? { firstTouch: get<Touch>("local", KEY.first), visitorId: get<string>("local", KEY.visitor), sessionId: get<{ id: string }>("session", KEY.session)?.id }
      : {}),
  };
}
