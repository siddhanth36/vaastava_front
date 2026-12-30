import { Page } from "../components/layout/Page";
import { PageHero } from "../components/layout/PageHero";
import { Label } from "../components/ui/Label";
import { ButtonA, ButtonLink } from "../components/ui/Button";
import { TLink } from "../components/ui/TLink";
import { getService } from "../data/services";
import { lowIncome, inr, yogadhan } from "../data/pricing";
import { site } from "../data/site";
import { bookPath, durationLabel, enquiryPath, generalBookPath } from "../data/booking";
import { useCatalogue } from "../lib/booking/catalogue";
import { useEffect, useMemo, useState } from "react";
import { api, type PriceList as PriceListData } from "../lib/booking/api";

/**
 * Informational price explorer. Range and benefits come from the CRM (Website → Price list); nothing here is a
 * booking price — consultations are always charged the fee shown in the booking flow. Hidden until tiers exist.
 */
function PriceExplorer() {
  const [data, setData] = useState<PriceListData | null>(null);
  const [i, setI] = useState(0);
  useEffect(() => {
    api.priceList().then(setData, () => setData(null));
  }, []);
  // Slider stops: the configured step grid, plus every tier price and the maximum, so each is reachable exactly.
  const stops = useMemo(() => {
    if (!data) return [];
    const grid = Array.from({ length: Math.floor((data.max - data.min) / data.step) + 1 }, (_, k) => data.min + k * data.step);
    return [...new Set([...grid, ...data.tiers.map((t) => t.priceInr), data.max])].filter((v) => v >= data.min && v <= data.max).sort((a, b) => a - b);
  }, [data]);
  if (!data?.tiers.length) return null;

  const price = stops[Math.min(i, stops.length - 1)]!;
  const tier = data.tiers.filter((t) => t.priceInr <= price).sort((a, b) => b.priceInr - a.priceInr)[0];
  const pct = stops.length > 1 ? (Math.min(i, stops.length - 1) / (stops.length - 1)) * 100 : 100;
  const jump = (p: number) => setI(stops.indexOf(p));

  return (
    <section aria-labelledby="explorer-title" className="price-explorer relative overflow-hidden text-ivory">
      <div className="shell grid gap-12 py-[clamp(4rem,9vw,7rem)] lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="t-label text-champagne">Explore by budget</p>
          <h2 id="explorer-title" className="t-h3 mt-5 max-w-[16ch]">
            See what each level of guidance <em className="cta-em">includes.</em>
          </h2>
          <p className="mt-6 max-w-[28rem] text-ivory/75">
            Move the slider to see the package available at that budget. These packages are a guide; the fee for a specific consultation is
            always shown before you pay when you book.
          </p>
        </div>
        <div className="lg:col-span-7">
          <output htmlFor="price-range" className="tabular block font-serif text-[clamp(3rem,8vw,5.5rem)] leading-none text-champagne">
            {inr(price)}
          </output>
          <input
            id="price-range"
            type="range"
            className="price-range mt-6"
            min={0}
            max={stops.length - 1}
            step={1}
            value={Math.min(i, stops.length - 1)}
            onChange={(e) => setI(Number(e.target.value))}
            aria-label="Budget"
            aria-valuetext={inr(price)}
            style={{ "--pct": `${pct}%` } as React.CSSProperties}
          />
          <div className="tabular mt-1 flex justify-between text-sm text-ivory/60">
            <span>{inr(data.min)}</span>
            <span>{inr(data.max)}</span>
          </div>
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Packages">
            {data.tiers.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => jump(t.priceInr)}
                aria-pressed={tier?.id === t.id}
                className={`rounded-full border px-4 py-1.5 text-sm transition-colors duration-500 ${tier?.id === t.id ? "border-champagne bg-champagne/15 text-champagne" : "border-ivory/20 text-ivory/70 hover:border-pink/60 hover:text-ivory"}`}
              >
                {t.name} · {inr(t.priceInr)}
              </button>
            ))}
          </div>
          <div className="mt-8 min-h-[12rem] rounded-2xl border border-champagne/30 bg-white/[0.04] p-6 sm:p-8" aria-live="polite">
            {tier ? (
              <div key={tier.id} className="price-benefit">
                <p className="t-label text-pink">Included at {inr(price)}</p>
                <p className="t-h4 mt-3">{tier.name}</p>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {tier.features.map((f) => (
                    <li key={f} className="flex gap-3 text-ivory/85">
                      <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rotate-45 bg-champagne" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-ivory/75">Packages start at {inr(Math.min(...data.tiers.map((t) => t.priceInr)))} — move the slider to see what is included.</p>
            )}
          </div>
          <p className="t-small mt-5 text-ivory/55">Informational packages. Booking fees are set per consultation and confirmed in the booking flow.</p>
        </div>
      </div>
    </section>
  );
}

function Row({ name, meta, price, to }: { name: string; meta?: string; price: string; to?: string }) {
  const inner = (
    <>
      <span className="text-[1.05rem]">{name}</span>
      {meta && <span className="t-label text-ink-muted">{meta}</span>}
      <span className="text-right font-mono text-forest">{price}</span>
    </>
  );
  return (
    <li className="border-b border-charcoal/12">
      {to ? (
        <TLink to={to} className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 py-4 transition-colors hover:text-forest sm:grid-cols-[1fr_7rem_8rem]">
          {inner}
        </TLink>
      ) : (
        <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 py-4 sm:grid-cols-[1fr_7rem_8rem]">{inner}</div>
      )}
    </li>
  );
}

export default function PriceList() {
  const home = getService("residential")!;
  const { categories, error } = useCatalogue();
  const concessional = categories?.find((c) => c.slug === "low-income")?.services;
  const general = useCatalogue("general");
  return (
    <Page
      title="Price list"
      description="Vaastava consultation charges: home Vastu per square foot, general consultations, numerology reports and concessional Vastu for low-income families."
      path="/price-list"
    >
      <PageHero
        label="Price list"
        title={
          <>
            Clear charges, <em className="text-terracotta">published.</em>
          </>
        }
        intro="All prices in Indian rupees, as listed in Vaastava’s booking system. Office, commercial and factory consultations are quoted per site."
      />

      <PriceExplorer />

      <section className="section-y bg-ivory pt-12">
        <div className="shell grid gap-24">
          {/* Home */}
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Label index="01">Vastu for home</Label>
              <p className="mt-5 max-w-[20rem] text-ink-muted" data-reveal="up">
                Charged per square foot. {home.chargesNote}
              </p>
              <div className="mt-6" data-reveal="up">
                <TLink to="/consultation/residential" className="link-u text-sm font-semibold text-forest">
                  How a home consultation works
                </TLink>
              </div>
            </div>
            <ul className="border-t border-charcoal/25 lg:col-span-8" data-reveal="up">
              {home.charges!.map((c) => (
                <Row key={c.name + c.level} name={`${c.name}${c.level ? " — " + c.level : ""}`} meta={c.note.length < 40 ? c.note : undefined} price={c.rate} />
              ))}
            </ul>
          </div>

          {/* Offices etc */}
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Label index="02">Office, commercial & factory</Label>
            </div>
            <div className="border-y border-charcoal/25 py-8 lg:col-span-8" data-reveal="up">
              <p className="t-h4 max-w-[30ch]">Quoted on the size and type of the premises.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink to={bookPath("office-commercial")} variant="ghost" magnetic={false}>
                  Office / commercial booking
                </ButtonLink>
                <ButtonLink to={bookPath("factory")} variant="ghost" magnetic={false}>
                  Factory booking
                </ButtonLink>
                <ButtonA href={site.phoneHref} variant="ghost" magnetic={false}>
                  Call {site.phone}
                </ButtonA>
              </div>
            </div>
          </div>

          {/* General */}
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Label index="03">General consultation</Label>
              <p className="mt-5 max-w-[20rem] text-ink-muted" data-reveal="up">
                Select any consultation to book it. Fees marked “On request” are quoted by our team before you pay.
              </p>
            </div>
            <ul className="border-t border-charcoal/25 lg:col-span-8" data-reveal="up">
              {general.categories?.flatMap((c) =>
                c.services.map((s) => (
                  <Row
                    key={s.id}
                    name={s.name}
                    meta={durationLabel(s.durationMinutes)}
                    price={s.pricingType === "ON_REQUEST" ? "On request" : s.price ? inr(s.price.amountInr) : "Price not published"}
                    to={generalBookPath(c.slug, s.code)}
                  />
                )),
              )}
              {!general.categories && (
                <li className="py-4 text-sm text-ink-muted">{general.error ? "Prices could not be loaded right now." : "Loading prices…"}</li>
              )}
            </ul>
          </div>

          {/* Concessional */}
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Label index="04">Vastu for low-income families</Label>
              <p className="mt-5 max-w-[22rem] text-ink-muted" data-reveal="up">
                Eligibility: {lowIncome.eligibility}
              </p>
            </div>
            <ul className="border-t border-charcoal/25 lg:col-span-8" data-reveal="up">
              {concessional?.map((s) => (
                <Row
                  key={s.code}
                  name={s.name}
                  meta={lowIncome.durations[s.code]}
                  price={s.price ? inr(s.price.amountInr) : "On request"}
                  to={bookPath("low-income", s.code)}
                />
              ))}
              {!concessional && (
                <li className="py-4 text-sm text-ink-muted">
                  {error ? "Fees could not be loaded right now — they are shown when you book." : "Loading fees…"}
                </li>
              )}
            </ul>
          </div>

          {/* Yogadhan */}
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Label index="05">Yogadhan</Label>
            </div>
            <ul className="border-t border-charcoal/25 lg:col-span-8" data-reveal="up">
              <Row name={`Free advice — ${yogadhan.day.toLowerCase()}`} meta={yogadhan.duration} price={yogadhan.price} to={enquiryPath("Yogadhan free advice (Saturday)")} />
            </ul>
          </div>

          <p className="t-small max-w-[44rem] text-ink-muted">
            Prices are as published by Vaastava. Vastu consultation fees are confirmed by the booking system at the time of payment.
          </p>
        </div>
      </section>
    </Page>
  );
}
