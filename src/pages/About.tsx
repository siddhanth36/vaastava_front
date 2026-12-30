import { Page } from "../components/layout/Page";
import { PageHero } from "../components/layout/PageHero";
import { Picture } from "../components/ui/Picture";
import { Label } from "../components/ui/Label";
import { FinalCTA } from "../components/sections/FinalCTA";
import { consultant } from "../data/consultant";

export default function About() {
  return (
    <Page
      title="About Ravi Kushal Garagandor"
      description="Vaastava is led by Ravi Kushal Garagandor — former Indian Army, trained under Mahavastu, Lunar Astro and Aroma Vastu, from a family lineage in Numerology and Vaastu Shastra."
      path="/about"
      image="/images/consultant-blazer-1600.webp"
    >
      <PageHero
        label="About"
        title={
          <>
            A practice rooted in <em className="text-terracotta">family,</em> study and the ground.
          </>
        }
        intro="Vaastava is operated by Ravi Kushal Garagandor, a Vastu consultant based in Mysuru."
        image="consultant-kurta"
        imageAlt="Ravi Kushal Garagandor in a yellow kurta, smiling, photographed outdoors in warm light"
        position="50% 25%"
      />

      <section className="section-y bg-ivory">
        <div className="shell grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Label index="01">In his words</Label>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <p data-reveal="split" className="t-h3">
              {consultant.story}
            </p>
            <div className="mt-12 grid gap-8 md:grid-cols-2">
              <p data-reveal="up" className="text-ink-muted">
                {consultant.heritage}
              </p>
              <p data-reveal="up" className="text-ink-muted">
                {consultant.approach}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative bg-ivory-deep">
        <div className="shell section-y grid gap-14 lg:grid-cols-12 lg:items-center">
          <div className="relative aspect-[4/5] overflow-hidden lg:col-span-5" data-reveal="clip">
            <Picture
              name="consultant-bandhgala"
              alt="Ravi Kushal Garagandor in a black bandhgala jacket, looking into the distance"
              sizes="(min-width:1024px) 40vw, 100vw"
              className="img-cover"
              position="38% 30%"
            />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Label index="02">Disciplines & languages</Label>
            <dl className="mt-10 border-t border-charcoal/15">
              {consultant.facts.map((f) => (
                <div key={f.label} data-reveal="up" className="grid gap-2 border-b border-charcoal/15 py-6 sm:grid-cols-[10rem_1fr]">
                  <dt className="t-label pt-1 text-ink-muted">{f.label}</dt>
                  <dd className="t-h4">{f.value}</dd>
                </div>
              ))}
            </dl>
            <p data-reveal="up" className="mt-8 text-ink-muted">
              You can consult in your own language — Kannada, English, Hindi, Urdu, Tamil, Telugu or Malayalam.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="sayings-title" className="section-y overflow-hidden bg-forest text-ivory">
        <div className="shell">
          <Label index="03" tone="light">
            Sayings
          </Label>
          <h2 id="sayings-title" className="sr-only">
            Sayings of Ravi Kushal Garagandor
          </h2>
          <ul className="mt-12 grid gap-px bg-ivory/12 md:grid-cols-2">
            {consultant.sayings.map((s) => (
              <li key={s.en} data-reveal="up" className="bg-forest p-8 md:p-12">
                <p className="t-h3">“{s.en}”</p>
                <p lang="kn" className="mt-6 font-kannada text-lg text-bronze-light">
                  {s.kn}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FinalCTA />
    </Page>
  );
}
