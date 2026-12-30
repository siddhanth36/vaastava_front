import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { Page } from "../components/layout/Page";
import { PageHero } from "../components/layout/PageHero";
import { Label } from "../components/ui/Label";
import { ExternalLink } from "../components/ui/Button";
import { site } from "../data/site";
import { Mail } from "lucide-react";

type Fields = { name: string; phone: string; email: string; location: string; message: string };
const empty: Fields = { name: "", phone: "", email: "", location: "", message: "" };

function validate(f: Fields) {
  const e: Partial<Record<keyof Fields, string>> = {};
  if (!f.name.trim()) e.name = "Enter your full name.";
  if (!/^[+\d][\d\s-]{7,}$/.test(f.phone.trim())) e.phone = "Enter a phone number, including the country code if outside India.";
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Enter an email address, like name@example.com.";
  if (!f.location.trim()) e.location = "Enter your state and city.";
  if (f.message.trim().length < 10) e.message = "Tell us a little about your space or question (at least 10 characters).";
  return e;
}

/**
 * The form composes an email to Vaastava in the visitor's own mail app — it does not
 * claim to submit anywhere it can't. Swap `onSubmit` for an API call when a backend endpoint exists.
 */
export default function Contact() {
  // ?topic=… (from Yogadhan / general consultation links) pre-fills the message.
  const [params] = useSearchParams();
  const topic = params.get("topic")?.slice(0, 120);
  const [f, setF] = useState<Fields>(() => (topic ? { ...empty, message: `I would like to book: ${topic}.\n\n` } : empty));
  const [errors, setErrors] = useState<ReturnType<typeof validate>>({});
  const [done, setDone] = useState(false);

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(f);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(`c-${first}`)?.focus();
      return;
    }
    const body = [`Name: ${f.name}`, `Phone: ${f.phone}`, `Email: ${f.email}`, `Location: ${f.location}`, "", f.message].join("\n");
    const subject = topic ? `${topic} — enquiry from ${f.name}` : `Enquiry from ${f.name} — ${f.location}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setDone(true);
  };

  const field = (k: keyof Fields, label: string, type = "text", auto?: string) => (
    <div>
      <label htmlFor={`c-${k}`} className="t-label text-ink-muted">
        {label} <span aria-hidden className="text-bronze-ink">*</span>
      </label>
      <input
        id={`c-${k}`}
        name={k}
        type={type}
        autoComplete={auto}
        value={f[k]}
        onChange={set(k)}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `c-${k}-err` : undefined}
        required
        className="field"
      />
      {errors[k] && (
        <p id={`c-${k}-err`} className="mt-2 text-sm text-error">
          {errors[k]}
        </p>
      )}
    </div>
  );

  return (
    <Page
      title="Contact"
      description="Contact Vaastava in Mysuru: +91 9036047399, contact@vaastava.com, #718/1 Thyagaraja Road, K R Mohalla."
      path="/contact"
    >
      <PageHero
        label="Contact"
        title={
          <>
            Start a <em className="text-terracotta">conversation.</em>
          </>
        }
        intro="Tell us about your space, or call. Consultations are available in seven languages."
      />

      <section className="section-y bg-ivory pt-12">
        <div className="shell grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Label index="01">Studio</Label>
            <address className="mt-8 not-italic">
              <a href={site.phoneHref} className="t-h2 block hover:text-forest" data-reveal="up">
                {site.phone}
              </a>
              <a href={`mailto:${site.email}`} className="link-u mt-4 inline-block text-lg" data-reveal="up">
                {site.email}
              </a>
              <p className="mt-10 text-lg leading-relaxed" data-reveal="up">
                {site.address.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </p>
              <ExternalLink href={site.mapsUrl} className="link-u mt-3 inline-block text-sm font-semibold text-forest">
                Open in Google Maps
              </ExternalLink>
            </address>
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2" data-reveal="up">
              {site.social.map((s) => (
                <li key={s.label}>
                  <ExternalLink href={s.href} className="link-r text-sm">
                    {s.label}
                  </ExternalLink>
                </li>
              ))}
            </ul>
            <div className="mt-12 aspect-[4/3] overflow-hidden bg-ivory-deep grayscale-[.6] sepia-[.15]" data-reveal="clip">
              <iframe
                title={`Map: ${site.addressLine}`}
                src={site.mapsEmbed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
              />
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <Label index="02">Leave a message</Label>
            {done ? (
              <div role="status" className="mt-10 border-t border-charcoal/15 pt-10">
                <Mail aria-hidden className="size-8 text-forest" strokeWidth={1.25} />
                <p className="t-h3 mt-6">Your email is ready to send.</p>
                <p className="mt-4 max-w-[30rem] text-ink-muted">
                  Your mail app should have opened with the message filled in — press send there. If nothing opened,
                  write to <a className="link-u text-forest" href={`mailto:${site.email}`}>{site.email}</a> or call{" "}
                  <a className="link-u text-forest" href={site.phoneHref}>{site.phone}</a>.
                </p>
                <button type="button" onClick={() => setDone(false)} className="btn btn-ghost mt-8">
                  Edit message
                </button>
              </div>
            ) : (
              <form noValidate onSubmit={onSubmit} className="mt-10 grid gap-8" aria-describedby="form-note">
                <div className="grid gap-8 sm:grid-cols-2">
                  {field("name", "Full name", "text", "name")}
                  {field("phone", "Phone number", "tel", "tel")}
                  {field("email", "Email address", "email", "email")}
                  {field("location", "Location (state, city)", "text", "address-level2")}
                </div>
                <div>
                  <label htmlFor="c-message" className="t-label text-ink-muted">
                    Message <span aria-hidden className="text-bronze-ink">*</span>
                  </label>
                  <textarea
                    id="c-message"
                    name="message"
                    rows={6}
                    value={f.message}
                    onChange={set("message")}
                    aria-invalid={!!errors.message}
                    aria-describedby={errors.message ? "c-message-err" : undefined}
                    required
                    className="field resize-y"
                  />
                  {errors.message && (
                    <p id="c-message-err" className="mt-2 text-sm text-error">
                      {errors.message}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-6">
                  <button type="submit" className="btn btn-solid">
                    <span>Compose email</span>
                    <Mail aria-hidden className="size-4" strokeWidth={1.5} />
                  </button>
                  <p id="form-note" className="t-small max-w-[20rem] text-ink-muted">
                    Opens your email app with this message addressed to {site.email}.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </Page>
  );
}
