import { ArrowRight } from "lucide-react";
import { Page } from "../components/layout/Page";
import { PageHero } from "../components/layout/PageHero";
import { Label } from "../components/ui/Label";
import { TLink } from "../components/ui/TLink";
import { site } from "../data/site";
import { bookingCategories, bookPath, enquiryPath } from "../data/booking";
import { useCatalogue } from "../lib/booking/catalogue";

const yogadhanOption = { title: "Yogadhan", note: "Free advice · Saturdays · 30 minutes · request a slot", to: enquiryPath("Yogadhan free advice (Saturday)") };

export default function Book() {
  // Active categories come from the CRM-managed catalogue; static copy is used while it loads or if it fails.
  const { categories } = useCatalogue();
  const options = [
    ...(categories
      ? categories.map((c) => ({ title: c.name, note: bookingCategories.find((b) => b.slug === c.slug)?.note ?? c.description ?? "", to: bookPath(c.slug) }))
      : bookingCategories.map((c) => ({ title: c.title, note: c.note, to: bookPath(c.slug) }))),
    yogadhanOption,
  ];
  return (
    <Page
      title="Book a consultation"
      description="Book a Vastu consultation with Vaastava for your home, office, commercial space or factory, or a free Yogadhan session."
      path="/book"
    >
      <PageHero
        label="Book"
        title={
          <>
            Book a <em className="text-terracotta">consultation.</em>
          </>
        }
        intro="Choose the kind of space, share your details and floor plan, and pay securely. Our team then contacts you to fix the appointment date and time."
      />

      <section className="section-y bg-ivory pt-12">
        <div className="shell grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Label index="01">Choose your space</Label>
            <div className="mt-8 grid gap-4 text-ink-muted" data-reveal="up">
              <p>Looking for a specific service — career, marriage, numerology or names?</p>
              <TLink to="/general-consultation" className="link-u w-fit text-sm font-semibold text-forest">
                Browse general consultations
              </TLink>
            </div>
          </div>
          <ul className="border-t border-charcoal/15 lg:col-span-8">
            {options.map((o, i) => (
              <li key={o.title} data-reveal="up" className="border-b border-charcoal/15">
                <TLink to={o.to} className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-7 sm:py-9">
                  <span className="t-label text-bronze-ink">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="block font-serif text-[clamp(2rem,4.4vw,3.8rem)] leading-none transition-[color,transform] duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-2 group-hover:text-forest">
                      {o.title}
                    </span>
                    <span className="mt-2 block text-sm text-ink-muted">{o.note}</span>
                  </span>
                  <span aria-hidden className="flex size-12 items-center justify-center rounded-full border border-charcoal/20 transition-colors duration-500 group-hover:border-forest group-hover:bg-forest group-hover:text-ivory">
                    <ArrowRight className="size-5" strokeWidth={1.25} />
                  </span>
                </TLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="shell mt-24 grid gap-10 border-t border-charcoal/15 pt-12 md:grid-cols-3">
          <div data-reveal="up">
            <p className="t-label text-ink-muted">Prefer to talk first?</p>
            <a href={site.phoneHref} className="t-h3 mt-3 block hover:text-forest">
              {site.phone}
            </a>
          </div>
          <div data-reveal="up">
            <p className="t-label text-ink-muted">Write to us</p>
            <a href={`mailto:${site.email}`} className="t-h4 link-u mt-3 inline-block">
              {site.email}
            </a>
          </div>
          <div data-reveal="up">
            <p className="t-label text-ink-muted">Already booked?</p>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
              <TLink to="/book/track" className="link-u font-semibold text-forest">
                Track your booking
              </TLink>
            </div>
          </div>
        </div>
      </section>
    </Page>
  );
}
