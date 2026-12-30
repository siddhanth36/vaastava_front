import { useEffect } from "react";
import { trackConsultationViewed } from "../lib/booking/attribution";
import { useParams } from "react-router-dom";
import { Page } from "../components/layout/Page";
import { Picture } from "../components/ui/Picture";
import { Label } from "../components/ui/Label";
import { ButtonA, ButtonLink } from "../components/ui/Button";
import { TLink } from "../components/ui/TLink";
import { FinalCTA } from "../components/sections/FinalCTA";
import { getService, services } from "../data/services";
import { site } from "../data/site";
import NotFound from "./NotFound";

const heroAlt: Record<string, string> = {
  residential: "A light-filled living room with a curved sofa and a full-height window onto green hills",
  office: "An open office with concrete ceilings, a long timber table and full-height glazing",
  commercial: "A lit commercial building entrance at dusk, with people walking in",
  factory: "A vast industrial hall with a polished concrete floor and steel roof trusses",
};

export default function ServicePage() {
  useEffect(trackConsultationViewed, []);
  const { slug } = useParams();
  const s = getService(slug);
  if (!s) return <NotFound />;
  const next = services[(services.indexOf(s) + 1) % services.length];

  return (
    <Page
      title={`${s.title} Vastu consultation`}
      description={`${s.title} Vastu consultation by Vaastava, Mysuru. ${s.short}`}
      path={`/consultation/${s.slug}`}
      image={`/images/${s.heroImage}-1600.webp`}
    >
      {/* Dark cinematic header */}
      <header className="relative isolate flex min-h-[92svh] flex-col justify-end overflow-hidden bg-cocoa text-ivory">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Picture name={s.heroImage} alt={heroAlt[s.slug]} priority sizes="100vw" className="img-cover scale-[1.15] opacity-60" data-parallax="0.08" />
        </div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,#39231F_0%,rgba(19,17,15,.3)_60%,rgba(33,29,25,.5)_100%)]" />
        <div className="shell pb-[clamp(2.5rem,7vh,5rem)] pt-[calc(var(--nav-h)+3rem)]">
          <nav aria-label="Breadcrumb" className="t-label flex gap-2 text-ivory/55" data-reveal="up">
            <TLink to="/" className="link-r">Home</TLink>
            <span aria-hidden>/</span>
            <span>Consultation</span>
            <span aria-hidden>/</span>
            <span aria-current="page" className="text-bronze-light">{s.title}</span>
          </nav>
          <p className="t-label mt-10 text-bronze-light" data-reveal="up">
            Consultation {s.index} / 04
          </p>
          <h1 data-reveal="words" className="t-mega mt-4">
            {s.title}
          </h1>
          <div className="mt-10 grid gap-8 border-t border-ivory/20 pt-8 md:grid-cols-[1fr_auto] md:items-end">
            <p data-reveal="up" className="t-lead max-w-[38rem] text-ivory/80">
              {s.intro}
            </p>
            <div data-reveal="up">
              <ButtonLink to={s.bookingTo} variant="bronze">
                {s.bookingLabel}
              </ButtonLink>
            </div>
          </div>
        </div>
      </header>

      {/* What is at stake */}
      <section className="section-y bg-ivory">
        <div className="shell grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Label index="01">What the consultation looks at</Label>
          </div>
          <div className="lg:col-span-8">
            <ul className="flex flex-wrap gap-x-3 gap-y-4">
              {s.focus.map((f) => (
                <li key={f} data-reveal="up" className="font-serif text-[clamp(2rem,4.2vw,4rem)] leading-none">
                  {f}
                  <span aria-hidden className="ml-3 text-bronze">/</span>
                </li>
              ))}
            </ul>
            <div className="mt-16 grid gap-10 md:grid-cols-2">
              <div data-reveal="up">
                <p className="t-label text-bronze-ink">The dosha audit observes</p>
                <ul className="mt-5 grid gap-2">
                  {s.auditFactors.map((a, i) => (
                    <li key={a} className="flex gap-4 border-b border-charcoal/12 pb-2">
                      <span className="t-label w-6 pt-1 text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="grid content-start gap-6">
                {s.audit.map((a) => (
                  <div key={a.name} data-reveal="up" className="border-l border-bronze pl-5">
                    <p className="t-h4">{a.name}</p>
                    <p className="mt-2 text-ink-muted">{a.items}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section-y bg-forest text-ivory">
        <div className="shell">
          <Label index="02" tone="light">How it is carried out</Label>
          <h2 data-reveal="words" className="t-h2 mt-6 max-w-[18ch]">
            From survey to <em className="text-lotus">remedy.</em>
          </h2>
          <ol className="mt-16 grid gap-px bg-ivory/12 sm:grid-cols-2 lg:grid-cols-4">
            {s.process.map((p, i) => (
              <li key={i} data-reveal="up" className="flex min-h-[15rem] flex-col bg-forest p-7">
                <span className="font-serif text-5xl text-bronze-light">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-auto pt-8 text-ivory/80">{p}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Charges */}
      <section className="section-y bg-ivory">
        <div className="shell grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Label index="03">Consultation charges</Label>
            <p data-reveal="up" className="mt-6 max-w-[22rem] text-ink-muted">
              {s.chargesNote}
            </p>
          </div>
          <div className="lg:col-span-8">
            {s.charges ? (
              <table className="w-full border-collapse text-left">
                <caption className="sr-only">{s.title} consultation charges</caption>
                <thead>
                  <tr className="t-label border-b border-charcoal/25 text-ink-muted">
                    <th scope="col" className="py-3 font-normal">Service</th>
                    <th scope="col" className="py-3 font-normal">Includes</th>
                    <th scope="col" className="py-3 text-right font-normal">Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {s.charges.map((c) => (
                    <tr key={c.name + c.level} className="border-b border-charcoal/12 align-top" data-reveal="up">
                      <th scope="row" className="py-6 pr-4 font-normal">
                        <span className="t-h4 block">{c.name}</span>
                        {c.level && <span className="t-label text-bronze-ink">{c.level}</span>}
                      </th>
                      <td className="py-6 pr-4 text-ink-muted">{c.note}</td>
                      <td className="whitespace-nowrap py-6 text-right font-mono text-forest">{c.rate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div data-reveal="up" className="border-y border-charcoal/15 py-10">
                <p className="t-h3 max-w-[22ch]">Charges are shared once we know the space.</p>
                <p className="mt-4 text-ink-muted">
                  Call or write with the approximate size and type of the premises, or book directly.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <ButtonLink to={s.bookingTo}>{s.bookingLabel}</ButtonLink>
                  <ButtonA href={site.phoneHref} variant="ghost">
                    Call {site.phone}
                  </ButtonA>
                </div>
              </div>
            )}
            <div className="mt-10 flex flex-wrap items-center justify-between gap-6" data-reveal="up">
              <ButtonLink to="/price-list" variant="ghost">
                See the full price list
              </ButtonLink>
              <TLink to={`/consultation/${next.slug}`} className="group text-right">
                <span className="t-label block text-ink-muted">Next consultation</span>
                <span className="t-h3 transition-colors group-hover:text-forest">{next.title} →</span>
              </TLink>
            </div>
          </div>
        </div>
      </section>

      <FinalCTA />
    </Page>
  );
}
