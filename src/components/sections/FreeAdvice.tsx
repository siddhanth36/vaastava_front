import { ButtonLink } from "../ui/Button";
import { Label } from "../ui/Label";
import { TLink } from "../ui/TLink";
import { bookPath, enquiryPath } from "../../data/booking";
import { inr, lowIncome } from "../../data/pricing";
import { useCatalogue } from "../../lib/booking/catalogue";

export function FreeAdvice() {
  // Options and fees are read live from the booking catalogue — never hardcoded here.
  const { categories } = useCatalogue();
  const options = categories?.find((c) => c.slug === "low-income")?.services ?? [];
  return (
    <section aria-labelledby="access-title" className="section-y relative overflow-hidden bg-cream text-ink">
      <svg aria-hidden data-draw viewBox="0 0 600 600" className="pointer-events-none absolute -left-40 -top-40 w-[min(80vw,720px)] text-saffron opacity-40" fill="none" stroke="currentColor" strokeWidth=".7">
        <rect x="100" y="100" width="400" height="400" />
        <path d="M233 100V500M367 100V500M100 233H500M100 367H500" />
        <circle cx="300" cy="300" r="280" />
        <circle cx="300" cy="300" r="200" strokeDasharray="2 6" />
      </svg>
      <div className="shell relative">
        <Label index="09">
          Our commitments
        </Label>
        <h2 id="access-title" data-reveal="words" className="t-display mt-8 max-w-[16ch]">
          Harmony should be accessible to <em className="text-terracotta">everyone.</em>
        </h2>

        <div className="mt-16 grid border-t border-saffron/50 md:grid-cols-2 lg:mt-24">
          <article data-reveal="up" className="flex flex-col border-b border-ink/12 py-10 md:border-b-0 md:border-r md:pr-10 lg:pr-16">
            <p className="t-label text-terracotta-ink">Every Saturday</p>
            <h3 className="t-h2 mt-5">Free advice</h3>
            <p className="mt-5 max-w-[30rem] text-ink-soft">
              Through Yogadhan, Vaastava offers free advice sessions every Saturday. Sessions are 30 minutes and are
              booked in advance.
            </p>
            <div className="mt-auto pt-10">
              <ButtonLink to={enquiryPath("Yogadhan free advice (Saturday)")} variant="bronze">
                Request a Yogadhan slot
              </ButtonLink>
            </div>
          </article>

          <article data-reveal="up" className="flex flex-col py-10 md:pl-10 lg:pl-16">
            <p className="t-label text-terracotta-ink">Vastu for special people</p>
            <h3 className="t-h2 mt-5">Vastu for low-income families</h3>
            <p className="mt-5 max-w-[30rem] text-ink-soft">
              Concessional consultations for {lowIncome.eligibility.charAt(0).toLowerCase() + lowIncome.eligibility.slice(1)}
            </p>
            {options.length > 0 && (
              <ul className="mt-6 grid gap-2 text-sm text-ink">
                {options.map((s) => (
                  <li key={s.code}>
                    <TLink to={bookPath("low-income", s.code)} className="flex justify-between gap-4 border-b border-saffron/30 pb-2 transition-colors hover:text-burgundy">
                      <span>{s.name}</span>
                      <span className="font-mono text-terracotta-ink">{s.price ? inr(s.price.amountInr) : "—"}</span>
                    </TLink>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-auto pt-10">
              <ButtonLink to={bookPath("low-income")} variant="ghost" className="text-burgundy">
                Check eligibility & book
              </ButtonLink>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
