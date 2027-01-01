import { useRef } from "react";
import { TLink } from "../ui/TLink";
import { Label } from "../ui/Label";
import { Lotus } from "../ui/Lotus";
import { gsap, useGSAP } from "../../lib/gsap";

/* ── Emblems: each path gets its own geometry. Hover/focus is pure CSS (see .path in index.css);
   GSAP only handles the entrance and scroll depth, on separate elements so the two never fight. ── */

const C = 100; // viewBox centre
const polar = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
};

/** Vastu Purusha grid (9×9 padas), the 16 Mahavastu zones and a needle that turns to Ishanya (NE) on hover. */
function VastuEmblem() {
  const cells = Array.from({ length: 8 }, (_, i) => 46 + ((i + 1) * 108) / 9);
  return (
    <svg viewBox="0 0 200 200" className="size-full overflow-visible" fill="none" aria-hidden>
      <g data-spin>
        <g className="text-saffron" stroke="currentColor">
          {Array.from({ length: 16 }, (_, i) => {
            const major = i % 4 === 0;
            const [x1, y1] = polar(78, i * 22.5);
            const [x2, y2] = polar(major ? 88 : 83, i * 22.5);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={major ? 1 : 0.6} />;
          })}
          <circle data-stroke cx={C} cy={C} r={78} strokeWidth={0.7} />
        </g>
        {(["N", "E", "S", "W"] as const).map((d, i) => {
          const [x, y] = polar(97, i * 90);
          return (
            <text key={d} x={x} y={y} dy="0.35em" textAnchor="middle" className="fill-terracotta-ink font-mono text-[8px]">
              {d}
            </text>
          );
        })}
      </g>
      <g className="text-terracotta" stroke="currentColor">
        <rect data-stroke x={46} y={46} width={108} height={108} strokeWidth={0.9} />
        {cells.map((v) => (
          <g key={v} strokeWidth={0.35} opacity={0.45}>
            <line x1={v} y1={46} x2={v} y2={154} />
            <line x1={46} y1={v} x2={154} y2={v} />
          </g>
        ))}
        <rect className="path-brahma" x={82} y={82} width={36} height={36} strokeWidth={0.9} />
        <line x1={46} y1={46} x2={154} y2={154} strokeWidth={0.35} opacity={0.5} />
        <line x1={154} y1={46} x2={46} y2={154} strokeWidth={0.35} opacity={0.5} />
      </g>
      <g className="path-needle">
        <path d="M100 30 L105 100 L100 106 L95 100 Z" className="fill-terracotta" />
        <path d="M100 170 L104 100 L96 100 Z" className="fill-saffron/50" />
        <circle cx={C} cy={C} r={3.2} className="fill-ivory stroke-terracotta" strokeWidth={1} />
      </g>
      <text x={154} y={38} className="path-ishanya fill-terracotta-ink font-mono text-[7px] tracking-[0.2em]">
        NE · ISHANYA
      </text>
    </svg>
  );
}

/** A dial of the nine root numbers around a {9/4} star; the dial steps one number on hover. */
function NumerologyEmblem() {
  const star = Array.from({ length: 10 }, (_, k) => polar(58, ((k * 4) % 9) * 40))
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`)
    .join(" ");
  return (
    <svg viewBox="0 0 200 200" className="size-full overflow-visible" fill="none" aria-hidden>
      <g data-spin>
        <g className="path-dial">
          <g className="path-orbit">
            <circle data-stroke cx={C} cy={C} r={84} className="stroke-saffron" strokeWidth={0.7} />
            {Array.from({ length: 9 }, (_, i) => {
              const [x, y] = polar(84, i * 40);
              const [tx, ty] = polar(72, i * 40);
              return (
                <g key={i}>
                  <circle cx={x} cy={y} r={2} className="fill-saffron" />
                  <text x={tx} y={ty} dy="0.35em" textAnchor="middle" className="fill-terracotta-ink font-serif text-[13px]">
                    {i + 1}
                  </text>
                </g>
              );
            })}
          </g>
        </g>
      </g>
      <circle cx={C} cy={C} r={58} className="stroke-terracotta/40" strokeWidth={0.5} strokeDasharray="1.5 3" />
      <path data-stroke d={star} className="path-star stroke-terracotta" strokeWidth={0.6} strokeLinejoin="round" />
      <circle cx={C} cy={C} r={26} className="fill-ivory stroke-saffron" strokeWidth={0.7} />
      <text x={C} y={C} dy="0.34em" textAnchor="middle" className="path-root fill-terracotta font-serif text-[40px] italic">
        9
      </text>
    </svg>
  );
}

/** Seed of life over a breathing light, with slow waves of energy rising from the bindu. */
function GuidanceEmblem() {
  const petals = Array.from({ length: 6 }, (_, i) => polar(26, i * 60));
  return (
    <svg viewBox="0 0 200 200" className="size-full overflow-visible" fill="none" aria-hidden>
      <defs>
        <radialGradient id="path-aura">
          <stop offset="0%" stopColor="#fbf3df" stopOpacity="1" />
          <stop offset="30%" stopColor="#e3c993" stopOpacity="0.55" />
          <stop offset="62%" stopColor="#8a7aa6" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#8a7aa6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={C} cy={C} r={96} fill="url(#path-aura)" className="path-aura" />
      <g className="path-waves stroke-saffron" strokeWidth={0.7}>
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={C} cy={C} r={30} style={{ animationDelay: `${i * -2.4}s` }} />
        ))}
      </g>
      <g data-spin>
        <g className="path-seed stroke-terracotta" strokeWidth={0.7}>
          <circle data-stroke cx={C} cy={C} r={52} strokeWidth={0.5} opacity={0.6} />
          <circle data-stroke cx={C} cy={C} r={26} />
          {petals.map(([x, y], i) => (
            <circle data-stroke key={i} cx={x} cy={y} r={26} />
          ))}
        </g>
      </g>
      <circle cx={C} cy={C} r={3} className="path-bindu fill-terracotta" />
    </svg>
  );
}

const paths = [
  {
    key: "numerology",
    no: "01",
    realm: "Numerology",
    title: "Discover Your Numbers",
    copy: ["Understand the significance of your birth date and name through personalised numerology analysis. Explore your personal numbers, strengths, opportunities and life patterns."],
    cta: "Explore Numerology",
    to: "/general-consultation",
    Emblem: NumerologyEmblem,
  },
  {
    key: "vastu",
    no: "02",
    realm: "Vastu",
    title: "Transform Your Spaces",
    copy: [
      "Discover how the planning, directions and energy patterns of your surroundings relate to everyday living and working environments.",
      "Personalised Vastu analysis and practical guidance for homes, workspaces, commercial properties and industries, with a focus on non-demolition solutions.",
    ],
    cta: "Explore Vastu",
    to: "/book",
    Emblem: VastuEmblem,
  },
  {
    key: "guidance",
    no: "03",
    realm: "Spiritual Guidance",
    title: "Find Clarity Within",
    copy: ["Explore meaningful guidance inspired by spiritual wisdom and reflective practices to understand life's challenges, relationships, personal development and important decisions."],
    cta: "Explore Spiritual Guidance",
    to: "/general-consultation",
    Emblem: GuidanceEmblem,
  },
];

/* Lotus petals drifting down through the scene (deterministic, so renders are stable). */
const petals = Array.from({ length: 7 }, (_, i) => ({
  x: 6 + ((i * 37) % 88),
  y: -6 + ((i * 23) % 40),
  s: [1, 0.7, 1.2, 0.85, 0.6, 1, 0.75][i],
  dur: 18 + (i % 4) * 5,
  delay: -((i * 4.3) % 20),
}));

const bg2Set = "/images/bg2-960.webp 960w, /images/bg2-1746.webp 1746w";
const bg3Set = "/images/bg3-960.webp 960w, /images/bg3-1746.webp 1746w";

/* Light motes rising off the water in How it works (deterministic). */
const motes = Array.from({ length: 14 }, (_, i) => ({
  x: 4 + ((i * 41) % 92),
  y: 45 + ((i * 29) % 50),
  s: 2 + (i % 3),
  dur: 14 + (i % 5) * 4,
  delay: -((i * 3.7) % 18),
}));

/** Scroll-linked bits shared by both painted backgrounds: a soft fade-in on arrival, then gentle parallax. */
function paintedBg(wide: boolean | undefined) {
  gsap.from("[data-bg]", { opacity: 0, duration: 2, ease: "power2.out", scrollTrigger: { trigger: "[data-bg]", start: "top 85%", once: true } });
  if (!wide) return;
  gsap.fromTo("[data-bg-stage]", { y: -30 }, { y: 30, ease: "none", scrollTrigger: { trigger: "[data-bg]", start: "top bottom", end: "bottom top", scrub: 0.8 } });
}

export function Pillars() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 768px)" },
        ({ conditions }) => {
          if (!conditions?.motion) return;
          const panels = gsap.utils.toArray<HTMLElement>("[data-path]");

          // Entrance: axis draws, then each path arrives — geometry first, words after.
          const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-paths]", start: "top 82%", once: true } });
          tl.fromTo("[data-axis]", { scaleX: 0 }, { scaleX: 1, duration: 1.8, ease: "expo.inOut" }, 0);
          tl.from("[data-node]", { scale: 0, opacity: 0, duration: 0.8, stagger: 0.18, ease: "back.out(2)" }, 0.5);
          panels.forEach((p, i) => {
            const at = 0.35 + i * 0.2;
            tl.from(p.querySelector("[data-emblem]"), { opacity: 0, scale: 0.86, rotation: -18, duration: 2, ease: "expo.out" }, at);
            p.querySelectorAll<SVGGeometryElement>("[data-stroke]").forEach((s) => {
              const len = s.getTotalLength();
              tl.fromTo(s, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut", clearProps: "strokeDasharray,strokeDashoffset" }, at);
            });
            tl.from(p.querySelectorAll("[data-rise]"), { opacity: 0, y: 26, duration: 1.3, stagger: 0.08, ease: "expo.out" }, at + 0.35);
          });

          paintedBg(conditions.wide);

          // Scroll depth: the geometry turns gently with the page (columns stay put so rows remain aligned).
          if (!conditions.wide) return;
          const scroll = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.8 };
          gsap.fromTo(root.current, { "--spin": "-14deg" }, { "--spin": "14deg", ease: "none", scrollTrigger: scroll });
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="pillars-title" className="paths section-y relative isolate overflow-hidden text-ink">
      {/* Ivory ground: slow violet / lotus haze, a faint golden mandala behind the heading, petals drifting through */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {/* Painted sunrise (bg2): parallax stage, a swaying copy of the bougainvillea, live sun + lamp light */}
        <div data-bg className="sec-bg">
          <div data-bg-stage className="sec-bg-stage">
            <img src="/images/bg2-1746.webp" srcSet={bg2Set} sizes="(min-width: 768px) 100vw, 200vw" alt="" width={1746} height={901} loading="lazy" decoding="async" className="sec-bg-img" />
            <img src="/images/bg2-1746.webp" srcSet={bg2Set} sizes="(min-width: 768px) 100vw, 200vw" alt="" width={1746} height={901} loading="lazy" decoding="async" className="sec-bg-img paths-sway" />
            <span className="sec-glow paths-sun" />
            <span className="sec-glow paths-flame" />
          </div>
        </div>
        <span className="paths-haze left-[-10%] top-[-12%] size-[42vw] bg-pink/40" />
        <span className="paths-haze right-[-12%] top-[30%] size-[38vw] bg-champagne/35 [animation-delay:-9s]" />
        <img src="/images/hero-mandala.svg" alt="" width={1000} height={1000} loading="lazy" decoding="async" className="mandala-spin absolute -right-[18vw] -top-[18vw] w-[min(70vw,900px)] opacity-[0.16] max-md:hidden" />
        {petals.map((p, i) => (
          <span key={i} className="paths-petal" style={{ left: `${p.x}%`, top: `${p.y}%`, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`, scale: p.s }} />
        ))}
      </div>
      <div className="shell relative">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <Label>What we offer</Label>
            <h2 id="pillars-title" data-reveal="words" className="t-h2 mt-6 max-w-[17ch] text-balance md:text-[clamp(2.4rem,4.6vw,4.75rem)]">
              Three Paths. One Purpose. <em className="paths-em">A More Balanced Life.</em>
            </h2>
          </div>
          <p data-reveal="up" className="max-w-[38ch] text-ink-soft md:col-span-4 md:justify-self-end">
            Every individual, space and life journey is unique. At Vaastava, we offer three complementary approaches to help you understand your surroundings, discover possibilities and move towards a more harmonious life.
          </p>
        </div>

        <div data-paths className="relative mt-16 md:mt-24">
          {/* Axis that threads the three paths together */}
          <div aria-hidden className="absolute inset-x-0 top-0 hidden md:block">
            <div data-axis className="h-px origin-left bg-[linear-gradient(90deg,transparent,var(--color-saffron)_12%,var(--color-saffron)_88%,transparent)]" />
            {[1, 3, 5].map((n) => (
              <span
                key={n}
                data-node
                className="absolute top-0 size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-saffron bg-ivory-warm"
                style={{ left: `${(n / 6) * 100}%` }}
              />
            ))}
          </div>

          <ul className="grid md:grid-cols-3 md:grid-rows-[auto_auto_auto_1fr_auto]">
            {paths.map(({ key, no, realm, title, copy, cta, to, Emblem }) => (
              <li
                key={key}
                data-path
                className="min-w-0 border-t border-saffron/40 first:border-t-0 md:row-span-5 md:grid md:grid-rows-subgrid md:border-t-0 md:border-l md:first:border-l-transparent"
              >
                <TLink to={to} className={`path path-${key} group relative isolate flex h-full flex-col px-1 py-12 sm:px-4 md:row-span-5 md:grid md:grid-cols-[minmax(0,1fr)] md:grid-rows-subgrid md:gap-0 md:px-[clamp(1.25rem,3vw,2.5rem)] md:pt-[clamp(3rem,5vw,4rem)]`}>
                  <span aria-hidden className="path-light pointer-events-none absolute inset-0 -z-10" />
                  <div data-emblem className="mx-auto aspect-square w-[min(64vw,15rem)] md:w-full md:max-w-[17rem] md:self-center">
                    <Emblem />
                  </div>
                  <p data-rise className="t-label mt-12 flex items-center gap-3 text-terracotta-ink">
                    <span>{no}</span>
                    <span aria-hidden className="h-px w-6 bg-current opacity-50" />
                    <span>{realm}</span>
                  </p>
                  <h3 data-rise className="t-h3 mt-4">
                    {title}
                  </h3>
                  <div data-rise className="mt-4 max-w-[36ch] flex-1 space-y-3 leading-[1.6] text-ink-soft">
                    {copy.map((c) => <p key={c}>{c}</p>)}
                  </div>
                  <span data-rise className="path-cta mt-8 inline-flex items-center gap-3 self-start whitespace-nowrap rounded-full border px-5 py-2.5 text-sm font-semibold text-terracotta-ink md:justify-self-start">
                    {cta}
                    <span aria-hidden className="path-arrow relative block h-px w-10 bg-current">
                      <span className="absolute -top-[3px] right-0 size-[7px] rotate-45 border-t border-r border-current" />
                    </span>
                  </span>
                </TLink>
              </li>
            ))}
          </ul>
        </div>

        <div data-reveal="up" className="mt-14 border-t border-saffron/40 pt-10 text-center md:mt-20">
          <p className="t-h4">Your Journey Towards Harmony Begins Here.</p>
          <p className="mt-3 text-ink-soft">Understand yourself. Harmonise your spaces. Enrich your life.</p>
        </div>
      </div>
    </section>
  );
}

/* ── How it works: three illustrated steps threaded on one golden line. Hover is CSS (.step in index.css);
   GSAP draws the line with scroll and brings each step in. ── */

const S = 60; // step viewBox centre (0 0 120 120)

/** A compass whose needle turns from its rest towards one of three paths. */
function ChooseArt() {
  return (
    <svg viewBox="0 0 120 120" className="size-full" fill="none" aria-hidden>
      <circle data-stroke cx={S} cy={S} r={52} className="stroke-saffron" strokeWidth={0.7} />
      <circle cx={S} cy={S} r={40} className="stroke-terracotta/40" strokeWidth={0.5} strokeDasharray="1.5 3" />
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} x1={S} y1={10} x2={S} y2={i % 2 ? 13 : 16} className="stroke-saffron" strokeWidth={0.8} transform={`rotate(${i * 45} ${S} ${S})`} />
      ))}
      {[-50, 0, 50].map((a) => (
        <rect key={a} x={S - 3} y={17} width={6} height={6} transform={`rotate(${a} ${S} ${S}) rotate(45 ${S} 20)`} className={`fill-ivory stroke-terracotta ${a === 50 ? "step-pick" : ""}`} strokeWidth={0.8} />
      ))}
      <g className="step-wobble">
        <g className="step-needle">
          <path d="M60 26 L63.5 60 L60 64 L56.5 60 Z" className="fill-terracotta" />
          <path d="M60 92 L62.8 60 L57.2 60 Z" className="fill-saffron/50" />
          <circle cx={S} cy={S} r={2.6} className="fill-ivory stroke-terracotta" strokeWidth={0.9} />
        </g>
      </g>
    </svg>
  );
}

/** A lock held inside a slowly turning protective ring. */
function RegisterArt() {
  return (
    <svg viewBox="0 0 120 120" className="size-full" fill="none" aria-hidden>
      <circle data-stroke cx={S} cy={S} r={52} className="stroke-saffron" strokeWidth={0.7} />
      <g className="step-orbit">
        <circle cx={S} cy={S} r={44} className="stroke-saffron" strokeWidth={0.8} strokeDasharray="2 5" />
        {[0, 120, 240].map((a) => (
          <circle key={a} cx={S} cy={16} r={1.8} className="fill-saffron" transform={`rotate(${a} ${S} ${S})`} />
        ))}
      </g>
      <circle data-stroke cx={S} cy={S} r={34} className="step-guard stroke-terracotta/60" strokeWidth={0.7} />
      <g className="step-shackle">
        <path d="M51 58 V51 a9 9 0 0 1 18 0 V58" className="stroke-terracotta" strokeWidth={1.4} strokeLinecap="round" />
      </g>
      <rect x={46} y={57} width={28} height={22} rx={3} className="fill-ivory stroke-terracotta" strokeWidth={1.1} />
      <circle cx={S} cy={66} r={2.4} className="step-key fill-terracotta" />
      <rect x={59.1} y={67} width={1.8} height={6} rx={0.9} className="step-key fill-terracotta" />
    </svg>
  );
}

/** A calendar with one day circled — the time the team arranges with you. */
function ConsultArt() {
  return (
    <svg viewBox="0 0 120 120" className="size-full" fill="none" aria-hidden>
      <circle data-stroke cx={S} cy={S} r={52} className="stroke-saffron" strokeWidth={0.7} />
      <g className="step-cal">
        <rect data-stroke x={33} y={37} width={54} height={48} rx={3} className="fill-ivory stroke-terracotta" strokeWidth={1.1} />
        <line x1={33} y1={48} x2={87} y2={48} className="stroke-terracotta" strokeWidth={0.8} />
        <line x1={46} y1={32} x2={46} y2={41} className="stroke-terracotta" strokeWidth={1.4} strokeLinecap="round" />
        <line x1={74} y1={32} x2={74} y2={41} className="stroke-terracotta" strokeWidth={1.4} strokeLinecap="round" />
        {[57, 66, 75].flatMap((y) =>
          [43, 54, 66, 77].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r={1.5} className="fill-saffron" />),
        )}
        <circle cx={66} cy={66} r={6} className="step-halo stroke-saffron" strokeWidth={0.8} />
        <circle data-stroke cx={66} cy={66} r={6} className="stroke-terracotta" strokeWidth={1.1} />
      </g>
    </svg>
  );
}

const steps = [
  {
    no: "01",
    name: "Choose Your Consultation",
    title: "Select the Guidance You Need.",
    copy: [
      "Explore our consultation services and choose the one that best suits your requirements. Whether it is Mahavastu, Numerology or Spiritual Guidance, select your preferred consultation.",
      "Your consultation fee is clearly displayed before booking.",
    ],
    Art: ChooseArt,
  },
  {
    no: "02",
    name: "Register & Book",
    title: "Share Your Details and Pay Securely.",
    copy: [
      "Complete the registration form with the necessary details and make your payment securely through Razorpay.",
      "Your personal information and consultation details are handled with confidentiality.",
    ],
    Art: RegisterArt,
  },
  {
    no: "03",
    name: "Consult & Receive Guidance",
    title: "Your Personalised Consultation Begins.",
    copy: [
      "Once your booking is received, our team will contact you to coordinate and confirm a convenient appointment.",
      "Ravi Kushal, Mahavastu Acharya, will personally guide you through your selected consultation with professional attention and personalised recommendations.",
    ],
    Art: ConsultArt,
  },
];

export function Steps() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 768px)" }, ({ conditions }) => {
        if (!conditions?.motion) return;
        const items = gsap.utils.toArray<HTMLElement>("[data-step]");
        paintedBg(conditions.wide);

        // Each step arrives in turn: art, then its number slides up, then the words.
        const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-steps]", start: "top 80%", once: true } });
        items.forEach((s, i) => {
          const at = i * 0.3;
          tl.from(s.querySelector("[data-art]"), { opacity: 0, scale: 0.8, duration: 1.4, ease: "expo.out" }, at);
          s.querySelectorAll<SVGGeometryElement>("[data-stroke]").forEach((g) => {
            const len = g.getTotalLength();
            tl.fromTo(g, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut", clearProps: "strokeDasharray,strokeDashoffset" }, at);
          });
          tl.from(s.querySelector("[data-num]"), { yPercent: 110, duration: 1, ease: "expo.out" }, at + 0.2);
          tl.from(s.querySelectorAll("[data-rise]"), { opacity: 0, y: 20, duration: 1.1, stagger: 0.08, ease: "expo.out" }, at + 0.3);
        });
        tl.from(".step-shackle", { y: -7, duration: 0.9, ease: "back.out(3)" }, 1.2); // the lock closes

        // The golden thread is drawn by the scroll itself, one segment per step.
        const axis = conditions.wide ? "scaleX" : "scaleY";
        const fills = gsap.utils.toArray<HTMLElement>("[data-fill]");
        gsap.set(fills, { [axis]: 0 });
        const draw = gsap.timeline({
          scrollTrigger: { trigger: "[data-steps]", start: "top 72%", end: conditions.wide ? "top 30%" : "bottom 65%", scrub: 0.6 },
        });
        fills.forEach((f) => draw.to(f, { [axis]: 1, ease: "none" }));
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="steps-title" className="steps section-y relative isolate text-ivory">
      {/* lotus medallion sitting on the seam between the ivory paths and the indigo night */}
      <span aria-hidden className="absolute left-1/2 top-0 z-10 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-champagne/60 bg-indigo shadow-[0_0_40px_rgb(244_185_78/0.35)]">
        <Lotus className="w-9 text-champagne" draw={false} strokeWidth={1.4} />
      </span>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {/* Painted lotus night (bg3): rippling water, a breathing lotus glow, motes of light drifting up */}
        <div data-bg className="sec-bg">
          <div data-bg-stage className="sec-bg-stage steps-stage">
            <img src="/images/bg3-1746.webp" srcSet={bg3Set} sizes="(min-width: 768px) 100vw, 220vw" alt="" width={1746} height={901} loading="lazy" decoding="async" className="sec-bg-img" />
            {[0, 1, 2].map((i) => (
              <span key={i} className="steps-ripple" style={{ animationDelay: `${i * -2.6}s` }} />
            ))}
            <span className="sec-glow steps-lotus" />
          </div>
          {motes.map((m, i) => (
            <span key={i} className="steps-mote" style={{ left: `${m.x}%`, top: `${m.y}%`, width: m.s, height: m.s, animationDuration: `${m.dur}s`, animationDelay: `${m.delay}s` }} />
          ))}
        </div>
        <svg data-draw viewBox="0 0 600 600" className="absolute -right-40 -top-24 w-[min(80vw,760px)] text-champagne opacity-[0.12]" fill="none" stroke="currentColor" strokeWidth=".7">
          <rect x="100" y="100" width="400" height="400" />
          <rect x="100" y="100" width="400" height="400" transform="rotate(45 300 300)" />
          <path d="M233 100V500M367 100V500M100 233H500M100 367H500" />
          <circle cx="300" cy="300" r="282" />
          <circle cx="300" cy="300" r="200" strokeDasharray="2 6" />
        </svg>
      </div>
      <div className="shell">
        <Label tone="light">How it works</Label>
        <div className="flex flex-wrap items-end justify-between gap-8">
          <h2 id="steps-title" data-reveal="words" className="t-h2 mt-6 max-w-[18ch] text-balance md:text-[clamp(2.4rem,4.6vw,4.75rem)]">
            Your Journey to Harmony Starts with <em className="text-champagne">Three Simple Steps.</em>
          </h2>
          <p data-reveal="up" className="max-w-[26rem] text-ivory/75">
            From choosing your consultation to receiving personalised guidance, we make the entire process simple, transparent and convenient.
          </p>
        </div>
        <ol
          data-steps
          className="mt-14 grid [--art:4.5rem] md:mt-20 md:grid-cols-3 md:grid-rows-[auto_auto_auto_auto] md:[--art:7.5rem]"
        >
          {steps.map(({ no, name, title, copy, Art }, i) => (
            <li
              key={no}
              data-step
              className={`step relative grid min-w-0 grid-cols-[var(--art)_minmax(0,1fr)] gap-x-5 pb-12 last:pb-0 md:row-span-4 md:grid-cols-[minmax(0,1fr)] md:grid-rows-subgrid md:gap-x-0 md:pb-0 md:pr-[clamp(1.5rem,4vw,4rem)] ${
                i === steps.length - 1 ? "step-last" : ""
              }`}
            >
              <span aria-hidden className="step-line">
                <span data-fill className="step-fill" />
              </span>
              <div data-art className="step-art relative z-10 row-span-3 size-[var(--art)] rounded-full md:row-span-1">
                <Art />
              </div>
              <p className="t-label flex items-center gap-3 self-center text-champagne md:mt-10 md:self-auto">
                <span className="inline-block overflow-hidden">
                  <span data-num className="inline-block">{no}</span>
                </span>
                <span aria-hidden className="h-px w-6 bg-current opacity-50" />
                <span data-rise>{name}</span>
              </p>
              <h3 data-rise className="t-h4 mt-3 max-w-[20ch] md:mt-4">
                {title}
              </h3>
              <div data-rise className="mt-3 max-w-[36ch] space-y-3 text-ivory/70 md:mt-4">
                {copy.map((c) => <p key={c}>{c}</p>)}
              </div>
            </li>
          ))}
        </ol>

        <div data-reveal="up" className="mt-16 border-t border-champagne/30 pt-10 text-center md:mt-20">
          <p className="t-h4 text-champagne">Simple. Secure. Personalised.</p>
          <p className="mt-3 font-serif text-lg">Your Space. Your Journey. Your Harmony.</p>
          <p className="mx-auto mt-3 max-w-[40ch] text-ivory/75">Take the first step towards a more harmonious living and working environment with Vaastava.</p>
        </div>
      </div>
    </section>
  );
}
