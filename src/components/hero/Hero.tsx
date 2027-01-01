import { useEffect, useRef } from "react";
import { Building2, Factory, House, Store } from "lucide-react";
import { gsap, SplitText, useGSAP } from "../../lib/gsap";
import { useApp } from "../layout/AppContext";
import { Picture } from "../ui/Picture";
import { ButtonLink } from "../ui/Button";
import { Mark } from "../ui/Mark";
import { useReducedMotion } from "../../hooks/useMediaQuery";

const areas = [
  { label: "Residential Spaces:", text: "Homes, Apartments, Villas and Residential Projects.", Icon: House },
  { label: "Workspaces:", text: "Offices, Corporate Spaces and Professional Establishments.", Icon: Building2 },
  { label: "Commercial Spaces:", text: "Shops, Showrooms, Hotels, Hospitals and Business Properties.", Icon: Store },
  { label: "Industrial Spaces:", text: "Factories, Manufacturing Units, Warehouses and Large Industrial Projects.", Icon: Factory },
];

/** Chakra points on the figure, as % of the 16:9 artwork (crown → root). */
export const chakras = [
  [49.4, "#a77bff"],
  [54.1, "#6f8bff"],
  [56.9, "#4aa8ff"],
  [60.6, "#43d27a"],
  [64.7, "#ffcc4a"],
  [68.8, "#ff9a3c"],
  [73.0, "#ff4a3c"],
] as const;

export const mandalaMask = {
  maskImage: "url(/images/hero-mandala-mask.png)",
  maskSize: "100% 100%",
  WebkitMaskImage: "url(/images/hero-mandala-mask.png)",
  WebkitMaskSize: "100% 100%",
};

const waterMask = {
  maskImage: "url(/images/hero-water-mask.png)",
  maskSize: "100% 100%",
  WebkitMaskImage: "url(/images/hero-water-mask.png)",
  WebkitMaskSize: "100% 100%",
};
const ripples = ["ripple-a", "ripple-b"];

/** Branch pieces from scripts/hero_breeze_water.py: box (% of artwork), pivot, period, delay, amplitude. */
export const leaves = [
  { l: 48.312, t: 1.778, w: 8.375, h: 17.556, o: "100% 44%", d: "5.7s", delay: "-1s", a: "1.1deg" },
  { l: 56.688, t: 0, w: 8, h: 21.667, o: "100% 15%", d: "7.3s", delay: "-3s", a: "0.8deg" },
  { l: 64.688, t: 0, w: 17.375, h: 23.778, o: "64.7% 0%", d: "6.1s", delay: "-4.5s", a: "0.5deg" },
];

/** A few slow motes drifting up through the halo: [left %, top %, delay s]. */
const motes = [
  [52, 40, 0], [57, 55, 3.5], [66, 36, 7], [69, 52, 1.8], [55, 30, 9.5], [64, 60, 5.2],
] as const;

export function Hero() {
  const { introDone } = useApp();
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  // Decorative loops pause while the hero is off screen (browsers already pause hidden tabs).
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-paused", !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Slow cinematic entrance once the preloader hands over.
  useGSAP(
    () => {
      if (!introDone || reduced) return;
      const split = SplitText.create("[data-hero-title]", { type: "words,lines", mask: "lines" });
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .fromTo("[data-hero-media]", { scale: 1.1, opacity: 0 }, { scale: 1, opacity: 1, duration: 3 }, 0)
        .from("[data-hero-brand]", { y: 20, opacity: 0, duration: 1.6 }, 0.3)
        .from(split.words, { yPercent: 110, duration: 1.6, stagger: 0.07 }, 0.5)
        .from("[data-hero-in]", { y: 24, opacity: 0, duration: 1.4, stagger: 0.09 }, 0.95);
      return () => split.revert();
    },
    { scope: root, dependencies: [introDone, reduced] },
  );

  // Gentle scroll parallax: the sanctuary drifts slower than the page.
  useGSAP(
    () => {
      if (reduced) return;
      const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to("[data-hero-media-wrap]", { yPercent: 12, ease: "none", scrollTrigger: st });
      gsap.to("[data-hero-content]", { y: -60, opacity: 0.25, ease: "none", scrollTrigger: st });
    },
    { scope: root, dependencies: [reduced] },
  );

  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-black text-ivory lg:block lg:h-[100svh] lg:min-h-[640px]"
    >
      {/* Artwork. A 16:9 box that covers the section, so chakra overlays stay pinned to the figure.
          Below lg it is a top band, centred on the figure. */}
      <div data-hero-media-wrap aria-hidden className="relative -z-10 h-[36svh] min-h-[250px] shrink-0 overflow-hidden lg:absolute lg:inset-0 lg:h-auto">
        <div className="absolute inset-y-0 left-1/2 aspect-video h-full -translate-x-[62%] lg:inset-y-auto lg:top-1/2 lg:h-auto lg:w-[max(100%,calc(max(100svh,640px)*16/9))] lg:-translate-x-1/2 lg:-translate-y-1/2">
          <div data-hero-media className="relative h-full w-full">
            <Picture name="hero-sanctuary" alt="" priority sizes="(min-width:1024px) 100vw, 180vw" className="absolute inset-0 h-full w-full" />
            {/* Living mandala. The group is masked by the figure + platform silhouette, so it stays behind
                the person; only the inner rotor turns. Centre = (972, 442) on the 1600×900 artwork. */}
            <div className="mandala absolute inset-0 mix-blend-screen" style={mandalaMask}>
              <span className="mandala-glow absolute left-[60.75%] top-[49.11%] aspect-square w-[44%] rounded-full bg-[radial-gradient(circle,rgba(255,226,170,.42),rgba(232,170,90,.16)_40%,transparent_68%)]" />
              <div className="absolute left-[60.75%] top-[49.11%] aspect-square w-[33.75%] -translate-x-1/2 -translate-y-1/2">
                <div className="mandala-breathe h-full w-full">
                  <div className="mandala-spin relative h-full w-full opacity-85">
                    <img src="/images/hero-mandala.svg" alt="" width={1000} height={1000} decoding="async" className="absolute inset-0 h-full w-full" />
                    <div className="mandala-sweep absolute inset-0">
                      <img src="/images/hero-mandala-hi.svg" alt="" width={1000} height={1000} decoding="async" className="mandala-sweep-counter h-full w-full opacity-60" />
                    </div>
                  </div>
                </div>
              </div>
              {motes.map(([x, y, d], i) => (
                <span key={i} className="mandala-mote absolute size-[0.35%] rounded-full bg-[#ffe8b8]" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} />
              ))}
            </div>
            {/* Water: two band-masked copies of the artwork, confined to the water surface, shift the
                reflections sideways while the bands drift — transforms only, no filters. */}
            <div className="absolute inset-0" style={waterMask}>
              {ripples.map((cls) => (
                <div key={cls} className={`ripple-bands ${cls} absolute inset-0`}>
                  <div className="ripple-counter h-full w-full">
                    <div className="ripple-sway h-full w-full">
                      <Picture name="hero-sanctuary" alt="" priority sizes="(min-width:1024px) 100vw, 180vw" className="h-full w-full" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {/* Breeze: the branch, cut from the artwork into three pieces, sways as a whole and piece by piece. */}
            <div className="breeze-branch absolute inset-0">
              {leaves.map((p, i) => (
                <img
                  key={i}
                  src={`/images/hero-leaves-${i}.webp`}
                  alt=""
                  decoding="async"
                  className={`breeze-piece absolute max-w-none`}
                  style={{ left: `${p.l}%`, top: `${p.t}%`, width: `${p.w}%`, height: `${p.h}%`, transformOrigin: p.o, animationDuration: p.d, animationDelay: p.delay, ["--sway" as string]: p.a }}
                />
              ))}
            </div>
            {/* Sunlight breathing at the horizon */}
            <span className="absolute left-[76.5%] top-[58.5%] size-[22%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,214,140,.55),transparent_62%)] mix-blend-screen motion-safe:animate-[breathe_9s_ease-in-out_infinite]" />
            {/* Seven chakra points, softly illuminated in sequence */}
            {chakras.map(([top, color], i) => (
              <span
                key={top}
                className="absolute left-[62.2%] size-[2.6%] -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen motion-safe:animate-[breathe_5s_ease-in-out_infinite]"
                style={{ top: `${top}%`, background: `radial-gradient(circle, ${color}, transparent 68%)`, animationDelay: `${i * 0.45}s` }}
              />
            ))}
          </div>
        </div>
        {/* Legibility: dark falls from the text side on desktop, from below on small screens */}
        <div className="absolute inset-0 bg-[linear-gradient(0deg,#000_2%,transparent_45%)] lg:bg-[linear-gradient(90deg,#000_0%,#000_26%,rgba(0,0,0,.6)_40%,transparent_55%)]" />
      </div>

      {/* Expert identity — upper right */}
      <p data-hero-in className="absolute right-[var(--gutter)] top-[calc(var(--nav-h)+1rem)] max-w-[min(15rem,45vw)] border-l border-saffron pl-3 text-left [text-shadow:0_1px_12px_rgba(0,0,0,.6)] sm:pl-4 lg:top-[calc(var(--nav-h)+2rem)] lg:max-w-[18rem]">
        <span className="block font-serif text-[clamp(0.68rem,0.62rem+0.25vw,0.8rem)] tracking-[0.08em] text-ivory/90 lg:text-champagne">Guided by</span>{" "}
        <span className="mt-1 block whitespace-nowrap text-[clamp(1rem,0.85rem+0.7vw,1.45rem)] font-semibold leading-tight tracking-[0.01em]"><span className="block">Ravi</span> <span className="block">Kushal</span> <span className="block">Garagandor,</span></span>{" "}
        <span className="block text-[clamp(0.75rem,0.7rem+0.2vw,0.9rem)] leading-snug text-ivory/80">Mahavastu Acharya.</span>
      </p>

      <div
        data-hero-content
        className="shell relative -mt-10 flex flex-1 flex-col pb-10 lg:mt-0 lg:h-full lg:justify-center lg:pb-[clamp(1.5rem,4vh,3rem)] lg:pt-[var(--nav-h)]"
      >
        <div className="max-w-[40rem]">
          {/* Brand lockup — desktop only; the nav carries the logo on small screens */}
          <div data-hero-brand className="mb-[clamp(1.25rem,3vh,2.25rem)] hidden w-fit flex-col items-center lg:flex [@media(max-height:860px)]:!hidden">
            <Mark className="h-[clamp(2.75rem,7vh,4.25rem)] w-auto" />
            <p className="mt-3 pl-[0.42em] text-[clamp(2rem,4.4vh,2.9rem)] font-extralight uppercase leading-none tracking-[0.42em]">Vaastava</p>
            <p className="mt-2 text-[0.95rem] tracking-[0.04em] text-ivory/85">Mahavastu Vastu Consultant</p>
            <span aria-hidden className="mt-2 h-px w-4/5 bg-[linear-gradient(90deg,transparent,var(--color-saffron),transparent)]" />
          </div>

          <p data-hero-in className="t-label text-gold-metal mb-3 w-fit lg:hidden">Mahavastu Vastu Consultant</p>
          <h1 id="hero-title" data-hero-title className="max-w-[20ch] text-balance font-serif text-[clamp(1.9rem,6.4vw,2.6rem)] leading-[1.08] tracking-[-0.01em] lg:text-[clamp(2.3rem,min(3.1vw,5.6vh),3.4rem)]">
            Vaastava – Transforming Spaces Through the Wisdom of <em className="text-gold-metal">Mahavastu</em>
          </h1>
          <span data-hero-in aria-hidden className="mt-[clamp(0.9rem,2.2vh,1.4rem)] block h-0.5 w-16 bg-saffron" />
          <p data-hero-in className="mt-[clamp(0.9rem,2.2vh,1.4rem)] max-w-[34rem] text-[0.98rem] leading-relaxed text-ivory/85 lg:text-[1.05rem]">
            Providing systematic Vastu analysis and practical, non-demolition solutions for Residential, Commercial, Corporate and Industrial Spaces.
          </p>

          <ul data-hero-in className="mt-[clamp(1.25rem,3vh,2rem)] grid gap-x-6 gap-y-4 sm:max-w-[36rem] sm:grid-cols-2">
            {areas.map(({ label, text, Icon }) => (
              <li key={label} className="flex gap-3 text-[0.8rem] leading-snug text-ivory/75">
                <Icon aria-hidden className="mt-0.5 size-6 shrink-0 text-gold" strokeWidth={1.1} />
                <span>
                  <span className="block font-semibold text-ivory">{label}</span> {text}
                </span>
              </li>
            ))}
          </ul>

          <p data-hero-in className="mt-[clamp(1.1rem,2.6vh,1.6rem)] font-serif text-[1rem] tracking-[0.02em] text-gold-metal lg:text-[1.1rem]">
            Analysis First. Practical Solutions. Harmonious Spaces.
          </p>

          <div data-hero-in className="mt-[clamp(1.1rem,3vh,2rem)]">
            <ButtonLink to="/book" variant="bronze" className="min-h-14 w-full justify-center px-6 text-center text-[0.98rem] sm:w-auto sm:px-9 sm:text-[1.02rem]">
              <span className="text-gold-deep">Book Your Personalised Consultation</span>
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
