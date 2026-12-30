import { trackConsultationViewed } from "../lib/booking/attribution";
import { useEffect, useRef } from "react";
import { ArrowRight, Phone } from "lucide-react";
import { Page } from "../components/layout/Page";
import { PageHero } from "../components/layout/PageHero";
import { FinalCTA } from "../components/sections/FinalCTA";
import { TLink } from "../components/ui/TLink";
import { useLateReveal } from "../components/animations/useScrollAnimations";
import { useCatalogue } from "../lib/booking/catalogue";
import { durationLabel, generalBookPath } from "../data/booking";
import { inr } from "../data/pricing";
import { site } from "../data/site";

/**
 * General consultations. Categories, services, prices and durations come from the booking catalogue (CRM → Services),
 * so nothing here is hard-coded. Selecting a service opens its booking form.
 */
export default function GeneralConsultation() {
  useEffect(trackConsultationViewed, []);
  const { categories, error } = useCatalogue("general");
  const list = useRef<HTMLDivElement>(null);
  useLateReveal(list, !!categories);

  return (
    <Page
      title="General consultation"
      description="General consultations at Vaastava: career, marriage, health, legal matters, Astro Vastu, names and numbers, and numerology chart reports."
      path="/general-consultation"
    >
      <PageHero
        label="General consultation"
        title={
          <>
            Guidance beyond the <em className="text-terracotta">plan.</em>
          </>
        }
        intro="Alongside Vastu for spaces, Vaastava offers individual consultations — for life questions, names and numbers, and detailed numerology reports."
      />

      <section className="section-y bg-ivory pt-12">
        <div ref={list} className="shell grid gap-20">
          {!categories && !error && (
            <div className="grid gap-8 lg:grid-cols-12" aria-busy="true" aria-label="Loading consultations">
              <div className="lg:col-span-3">
                <div className="h-4 w-40 animate-pulse bg-cream" />
              </div>
              <ul className="border-t border-charcoal/15 lg:col-span-9">
                {[0, 1, 2, 3, 4].map((i) => (
                  <li key={i} className="border-b border-charcoal/15 py-6">
                    <div className="h-7 w-2/3 animate-pulse bg-cream" />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {error && (
            <div role="alert" className="border-y border-charcoal/15 py-10">
              <p className="t-h4">We couldn’t load the consultations.</p>
              <p className="mt-3 text-ink-muted">{error}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={() => window.location.reload()} className="btn btn-solid">
                  <span>Try again</span>
                </button>
                <a href={site.phoneHref} className="btn btn-ghost">
                  <Phone aria-hidden className="size-4" strokeWidth={1.5} />
                  <span>Call {site.phone}</span>
                </a>
              </div>
            </div>
          )}

          {categories
            ?.filter((c) => c.services.length > 0)
            .map((c, gi) => (
              <div key={c.slug} className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-3" data-reveal-late="up">
                  {/* Same markup as <Label>, revealed after the live catalogue loads. */}
                  <p className="t-label flex items-center gap-3 text-bronze-ink">
                    <span aria-hidden className="inline-block h-px w-8 bg-current" />
                    <span>{c.name}</span>
                    <span className="opacity-70">/ {String(gi + 1).padStart(2, "0")}</span>
                  </p>
                </div>
                <ul className="border-t border-charcoal/15 lg:col-span-9">
                  {c.services.map((s) => {
                    const fee = s.pricingType === "ON_REQUEST" ? "On request" : s.price ? inr(s.price.amountInr) : "Price not published";
                    return (
                      <li key={s.id} data-reveal-late="up" className="border-b border-charcoal/15">
                        <TLink
                          to={generalBookPath(c.slug, s.code)}
                          className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-6 sm:grid-cols-[1fr_7rem_8rem_auto]"
                        >
                          <span className="t-h4 transition-transform duration-500 group-hover:translate-x-2 group-hover:text-forest">{s.name}</span>
                          <span className="t-label text-ink-muted max-sm:order-3">{durationLabel(s.durationMinutes)}</span>
                          <span className="text-right font-mono text-forest max-sm:col-start-2 max-sm:row-start-1">{fee}</span>
                          <span aria-hidden className="hidden size-9 items-center justify-center rounded-full border border-charcoal/20 transition-colors group-hover:border-forest group-hover:bg-forest group-hover:text-ivory sm:flex">
                            <ArrowRight className="size-4" strokeWidth={1.5} />
                          </span>
                          <span className="sr-only">Book {s.name}</span>
                        </TLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          <p className="t-small max-w-[44rem] text-ink-muted">
            Prices and durations are as published by Vaastava and are confirmed when you book. Select a consultation to book it:
            fixed-fee consultations are paid securely online; for those marked “On request”, our team sends you a quote first.
          </p>
        </div>
      </section>
      <FinalCTA />
    </Page>
  );
}
