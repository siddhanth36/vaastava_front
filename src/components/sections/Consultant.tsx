import { Picture } from "../ui/Picture";
import { Label } from "../ui/Label";
import { TLink } from "../ui/TLink";
import { consultant } from "../../data/consultant";
import { ArrowRight } from "lucide-react";
import { Lotus } from "../ui/Lotus";

export function Consultant() {
  return (
    <section aria-labelledby="consultant-title" className="founder relative isolate overflow-hidden text-ivory">
      {/* sacred geometry: the hero's mandala, very faint, turning slowly behind the portrait */}
      <img
        aria-hidden
        src="/images/hero-mandala.svg"
        alt=""
        width={1000}
        height={1000}
        loading="lazy"
        decoding="async"
        className="mandala-spin pointer-events-none absolute -left-[22vw] top-[8%] -z-10 w-[min(90vw,1100px)] opacity-[0.09]"
      />
      <div className="shell section-y relative grid gap-y-14 lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-5">
          <div className="relative mx-auto max-w-[30rem] lg:sticky lg:top-28">
            {/* gilded arch, echoing the lotus portal above */}
            <span aria-hidden className="absolute -inset-3 rounded-t-full border border-champagne/45 shadow-[0_0_80px_-20px_rgb(244_185_78/0.45)] sm:-inset-4" />
            <div className="relative aspect-[3/4] overflow-hidden rounded-t-full" data-reveal="clip">
              <Picture
                name="consultant-blazer"
                alt="Ravi Kushal Garagandor, Vastu consultant, standing beside an iron railing on a tree-lined street"
                sizes="(min-width:1024px) 40vw, 100vw"
                className="img-cover scale-[1.08]"
                position="47% 30%"
                data-parallax="0.05"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-[linear-gradient(0deg,rgba(23,19,28,.85),transparent)] p-5 pt-16">
                <span className="t-label text-ivory">Founder · Vaastava</span>
                <span className="t-label text-champagne">Mysuru</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:col-span-7 lg:pl-6">
          <Label tone="light">Your consultant</Label>
          <h2 id="consultant-title" className="sr-only">
            About {consultant.name}
          </h2>
          <p aria-hidden data-reveal="words" className="t-mega mt-8 max-w-full text-center text-champagne text-[clamp(2.6rem,6.2vw,6.25rem)] leading-[1.08] tracking-[-0.02em] [overflow-wrap:anywhere]">
            Ravi <br />
            Kushal <br />
            <em className="text-ivory">Garagandor</em>
          </p>

          <p data-reveal="up" className="t-h4 mt-12 flex items-center gap-4 text-ivory">
            <Lotus className="w-10 shrink-0 text-champagne" draw={false} strokeWidth={1.3} />
            Experience. Understanding. Harmony.
          </p>

          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <p data-reveal="up" className="text-ivory/72">
              A former member of the Indian Army, Ravi Kushal spent more than twenty years studying how the cosmos and
              space work together, before training under the guidance of Mahavastu, Lunar Astro, Aroma Vastu and
              occult masters.
            </p>
            <p data-reveal="up" className="text-ivory/72">
              His grounding comes from family: a lineage in Numerology and Vaastu Shastra. Today he consults on homes,
              workplaces and factories — in Kannada, English, Hindi, Urdu, Tamil, Telugu or Malayalam.
            </p>
          </div>

          <figure className="mt-14 border-l-2 border-radiant pl-6 md:mt-20 md:pl-10">
            <blockquote data-reveal="split" className="t-h3 max-w-[24ch] text-ivory">
              “Each and every problem can be solved, step by step, through the <em className="text-champagne">right person.</em>”
            </blockquote>
            <figcaption data-reveal="up" className="t-label mt-6 text-champagne">
              — {consultant.name}
            </figcaption>
          </figure>

          <dl className="mt-14 grid border-t border-champagne/25 sm:grid-cols-2">
            {consultant.facts.map((f) => (
              <div key={f.label} data-reveal="up" className="border-b border-champagne/15 py-5 sm:odd:pr-6 sm:even:border-l sm:even:pl-6">
                <dt className="t-label text-champagne/80">{f.label}</dt>
                <dd className="mt-2 text-[0.98rem] text-ivory/90">{f.value}</dd>
              </div>
            ))}
          </dl>

          <div data-reveal="up" className="mt-10">
            <TLink to="/about" className="group inline-flex items-center gap-3 text-[0.95rem] font-semibold text-champagne">
              <span className="link-u">Read his story</span>
              <ArrowRight aria-hidden className="size-4 transition-transform duration-500 group-hover:translate-x-1" strokeWidth={1.5} />
            </TLink>
          </div>
        </div>
      </div>
    </section>
  );
}
