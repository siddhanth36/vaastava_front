import type { FormField } from "./api";

/** Mirrors backend/src/lib/validation.ts so visitors get instant feedback. The server re-validates everything. */
export const MAX_UPLOAD_MB = 10;
export const ACCEPTED_TYPES: Record<string, string[]> = {
  "application/pdf": [".pdf"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
};
export const ACCEPT_ATTR = ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png";

export function normalizePhone(raw: string): string | null {
  let s = raw.trim().replace(/[\s\-().]/g, "");
  if (s.startsWith("00")) s = "+" + s.slice(2);
  if (/^\+91[6-9]\d{9}$/.test(s)) return s;
  if (/^(?:91|0)?[6-9]\d{9}$/.test(s)) return "+91" + s.slice(-10);
  if (s.startsWith("+91")) return null;
  if (/^\+[1-9]\d{6,14}$/.test(s)) return s;
  return null;
}

export type DetailFields = { fullName: string; phone: string; email: string; message: string };

export function validateDetails(f: DetailFields) {
  const e: Partial<Record<keyof DetailFields, string>> = {};
  const name = f.fullName.trim();
  if (name.length < 2) e.fullName = "Enter your full name.";
  else if (name.length > 120) e.fullName = "Name is too long.";
  else if (!/^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u.test(name)) e.fullName = "Use letters only for your name.";
  if (!f.phone.trim()) e.phone = "Enter your phone number.";
  else if (!normalizePhone(f.phone)) e.phone = "Enter a valid 10-digit Indian mobile number, or include the country code (e.g. +44…).";
  const email = f.email.trim();
  // Optional (phone is the required contact); validated only when given.
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))) e.email = "Enter a valid email address, like name@example.com.";
  const msg = f.message.trim();
  if (msg.length < 10) e.message = "Please describe your concern in at least 10 characters.";
  else if (msg.length > 4000) e.message = "Please keep the description under 4,000 characters.";
  return e;
}

export function validateFile(file: File): string | null {
  const dot = file.name.lastIndexOf(".");
  const ext = dot >= 0 ? file.name.slice(dot).toLowerCase() : "";
  const exts = ACCEPTED_TYPES[file.type];
  if (!exts || !exts.includes(ext)) return "Only PDF, JPG and PNG files are accepted.";
  if (file.size === 0) return "This file is empty.";
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) return `The file is larger than ${MAX_UPLOAD_MB} MB. Please upload a smaller scan or export.`;
  return null;
}

export const formatBytes = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

// ─── General consultations (mirrors backend/src/services/formFields.ts and lib/validation.ts) ──

export type LocationFields = { city: string; state: string; country: string };
const PLACE_RE = /^[\p{L}\p{M}][\p{L}\p{M} .,'’()-]*$/u;

export function validateLocation(f: LocationFields) {
  const e: Partial<Record<keyof LocationFields, string>> = {};
  const check = (k: keyof LocationFields, empty: string, what: string) => {
    const v = f[k].trim();
    if (!v) e[k] = empty;
    else if (v.length > 100) e[k] = `The ${what} is too long.`;
    else if (!PLACE_RE.test(v)) e[k] = `Use letters only for the ${what}.`;
  };
  check("city", "Enter your city.", "city");
  check("state", "Enter your state or region.", "state");
  check("country", "Enter your country.", "country");
  return e;
}

const todayIst = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

/** Errors keyed `form.<key>`, exactly as the API returns them. */
export function validateAnswers(fields: FormField[], answers: Record<string, string>) {
  const e: Record<string, string> = {};
  for (const f of fields) {
    const v = (answers[f.key] ?? "").trim();
    const k = `form.${f.key}`;
    if (!v) {
      if (f.required) e[k] = f.type === "select" ? `Choose ${f.label.toLowerCase()}.` : `Enter ${f.label.toLowerCase()}.`;
      continue;
    }
    const max = f.maxLength ?? (f.type === "textarea" ? 2000 : 200);
    if ((f.type === "text" || f.type === "textarea") && v.length > max) e[k] = `Please keep this under ${max.toLocaleString("en-IN")} characters.`;
    if (f.type === "date") {
      const ok = /^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v && v >= "1900-01-01";
      if (!ok) e[k] = "Enter a valid date.";
      else if (f.past && v > todayIst()) e[k] = "This date cannot be in the future.";
    }
    if (f.type === "number" && !/^-?\d{1,12}(\.\d{1,2})?$/.test(v)) e[k] = "Enter a number.";
    if (f.type === "select" && !f.options?.includes(v)) e[k] = "Choose one of the listed options.";
  }
  return e;
}

export const todayIstDate = todayIst;
