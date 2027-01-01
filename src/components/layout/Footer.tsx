import { useRef } from "react";
import { site, nav } from "../../data/site";
import { services } from "../../data/services";
import { TLink } from "../ui/TLink";
import { OPEN_CONSENT_EVENT } from "./ConsentBanner";
import { Mark } from "../ui/Mark";
import { ButtonLink, ExternalLink } from "../ui/Button";
import { Lotus } from "../ui/Lotus";
import { gsap, useGSAP } from "../../lib/gsap";

export function Footer() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-foot-letter]", {
          yPercent: 100,
          duration: 1.4,
          stagger: 0.045,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-foot-word]", start: "top 98%", once: true },
        });
        gsap.from("[data-foot-col]", {
          y: 30,
          opacity: 0,
          duration: 1.2,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const year = new Date().getFullYear();

  return (
    <footer ref={root} className="relative overflow-hidden bg-midnight text-ivory">
      <div className="shell pt-24">
        <div aria-hidden className="rule-ornament mb-16 text-champagne">
          <Lotus className="w-14" draw={false} strokeWidth={1.2} />
        </div>
        <div className="grid gap-12 border-b border-ivory/15 pb-16 md:grid-cols-2 lg:grid-cols-12">
          <div data-foot-col className="lg:col-span-4">
            <Mark className="h-11 w-auto" />
            <p className="mt-6 max-w-[22rem] text-ivory/65">
              Mahavastu, numerology and spiritual guidance with Ravi Kushal — for spaces and lives in harmony.
            </p>
            <ButtonLink to="/book" variant="bronze" className="mt-8">
              Book a Consultation
            </ButtonLink>
          </div>

          <nav data-foot-col aria-label="Footer" className="lg:col-span-2">
            <p className="t-label text-champagne">Navigate</p>
            <ul className="mt-5 grid gap-2.5 text-[0.95rem]">
              {nav
                .filter((n) => !n.children)
                .map((n) => (
                  <li key={n.to}>
                    <TLink to={n.to} className="link-r text-ivory/85 [--link-line:var(--color-saffron)]">
                      {n.label}
                    </TLink>
                  </li>
                ))}
            </ul>
          </nav>

          <div data-foot-col className="lg:col-span-2">
            <p className="t-label text-champagne">Consultation</p>
            <ul className="mt-5 grid gap-2.5 text-[0.95rem]">
              {services.map((s) => (
                <li key={s.slug}>
                  <TLink to={`/consultation/${s.slug}`} className="link-r text-ivory/85 [--link-line:var(--color-saffron)]">
                    {s.title}
                  </TLink>
                </li>
              ))}
              <li>
                <TLink to="/book" className="link-r text-ivory/85 [--link-line:var(--color-saffron)]">
                  Book an appointment
                </TLink>
              </li>
              <li>
                <TLink to="/book/track" className="link-r text-ivory/85 [--link-line:var(--color-saffron)]">
                  Track your booking
                </TLink>
              </li>
            </ul>
          </div>

          <address data-foot-col className="not-italic lg:col-span-4">
            <p className="t-label text-champagne">Studio</p>
            <ExternalLink href={site.mapsUrl} className="mt-5 block text-[0.95rem] leading-relaxed text-ivory/85 hover:text-ivory">
              {site.address.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </ExternalLink>
            <a href={site.phoneHref} className="mt-5 block font-serif text-3xl text-champagne transition-colors hover:text-ivory">
              {site.phone}
            </a>
            <a href={`mailto:${site.email}`} className="link-r mt-1 inline-block text-ivory/85 [--link-line:var(--color-saffron)]">
              {site.email}
            </a>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {site.social.map((s) => (
                <li key={s.label}>
                  <ExternalLink href={s.href} className="link-r font-semibold text-champagne hover:text-ivory [--link-line:var(--color-saffron)]">
                    {s.label}
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </address>
        </div>

        <div className="flex flex-col gap-3 py-6 text-xs text-ivory/65 sm:flex-row sm:justify-between">
          <p>
            © 2024–{year} Vaastava. All rights reserved.{" "}
            <button type="button" className="link-r ml-2 text-ivory/85 [--link-line:var(--color-saffron)]" onClick={() => window.dispatchEvent(new CustomEvent(OPEN_CONSENT_EVENT))}>
              Privacy choices
            </button>
          </p>
          <p>Mysuru · {site.coords.label}</p>
        </div>
      </div>

      <p data-foot-word aria-hidden className="select-none overflow-hidden whitespace-nowrap px-[2vw] pb-[3vw] pt-[4vw] text-center font-serif text-[21vw] leading-[0.95] tracking-[-0.04em] text-champagne/15">
        {"Vaastava".split("").map((c, i) => (
          <span key={i} data-foot-letter className="inline-block">
            {c}
          </span>
        ))}
      </p>
    </footer>
  );
}
