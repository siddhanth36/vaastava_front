import { useId, useRef, useState } from "react";
import { ArrowRight, Building2, Factory, House, ShieldCheck, type LucideIcon, type LucideProps } from "lucide-react";
import { bookPath } from "../../data/booking";
import { srcFor, srcSetFor, type ImageKey } from "../../lib/images";
import { TLink } from "../ui/TLink";
import { Label } from "../ui/Label";
import { gsap, useGSAP } from "../../lib/gsap";

/* ── Consultation gateways at twilight. Four selectors on a golden semicircle over the painted lotus portal (consult-portal); the light,
   geometry, water and leaves are live overlays placed in % of the painting. Hover/focus is CSS (.cg-orbit rules in
   index.css), a tap sets data-open on touch screens; GSAP only choreographs the entrance. ── */

const C = 150;
const polar = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
};
const ring = (n: number, rA: number, rB: number) =>
  Array.from({ length: n * 2 }, (_, i) => polar(i % 2 ? rB : rA, (i * 180) / n).map((v) => v.toFixed(1)).join(",")).join(" ");

/** Outline lotus in the same stroke style as the lucide icons (lucide has none). */
function LotusIcon(props: LucideProps) {
  const { strokeWidth = 1.1, className } = props;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round" className={className} aria-hidden>
      <path d="M12 19c-1.8-1.9-2.7-4.4-2.7-7S10.2 6.9 12 5c1.8 1.9 2.7 4.4 2.7 7s-.9 5.1-2.7 7Z" />
      <path d="M12 19c-2.6-.4-4.8-1.8-6-4.2-.5-1-.8-2-.9-3 2.4.3 4.6 1.3 6 3.2" />
      <path d="M12 19c2.6-.4 4.8-1.8 6-4.2.5-1 .8-2 .9-3-2.4.3-4.6 1.3-6 3.2" />
      <path d="M12 19c-3.4.4-6.6-.5-9-2.6 1.3-.9 2.8-1.4 4.4-1.5M12 19c3.4.4 6.6-.5 9-2.6-1.3-.9-2.8-1.4-4.4-1.5" />
    </svg>
  );
}

type Panel = { no: string; title: string; copy: string; to: string; Icon: LucideIcon | typeof LotusIcon; img: ImageKey };

/** Selector angles on the semicircle (deg from the horizontal; negative = above centre). */
const angles = [-60, -20, 20, 60];

const panels: Panel[] = [
  { no: "01", title: "Home", copy: "Houses, flats, plots and new construction.", to: bookPath("home"), Icon: House, img: "hero-residence" },
  { no: "02", title: "Office & Commercial", copy: "Offices, shops, showrooms and institutions.", to: bookPath("office-commercial"), Icon: Building2, img: "commercial" },
  { no: "03", title: "Factory", copy: "Industrial units, warehouses and production sites.", to: bookPath("factory"), Icon: Factory, img: "factory-exterior" },
  { no: "04", title: "Personal Consultation", copy: "Numerology, names, career, marriage and health.", to: "/general-consultation", Icon: LotusIcon, img: "hero-sanctuary" },
];

/* ── Live geometry over the painted mandala: four layers, each in its own composited div so the GPU only rotates a
   pre-drawn image (no per-frame repaint). Speeds differ and alternate direction. ── */
const lens = (r1: number, r2: number, deg: number, w = 9) => {
  const [x1, y1] = polar(r1, deg);
  const [x2, y2] = polar(r2, deg);
  const [ax, ay] = polar((r1 + r2) / 2, deg - w);
  const [bx, by] = polar((r1 + r2) / 2, deg + w);
  return `M${x1} ${y1} Q${ax} ${ay} ${x2} ${y2} Q${bx} ${by} ${x1} ${y1}Z`;
};
const pts = (r: number, n: number, off = 0) => Array.from({ length: n }, (_, i) => polar(r, off + (i * 360) / n).join(",")).join(" ");

function Layer({ className, children }: { className: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <div className={`cg-layer ${className}`}>
      <svg viewBox="0 0 300 300" fill="none" className="size-full overflow-visible">
        <defs>
          <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g filter={`url(#${id})`}>{children}</g>
      </svg>
    </div>
  );
}

function Mandala() {
  return (
    <>
      {/* outer dial: 72 graduations, two rings, eight glowing nodes */}
      <Layer className="cg-l1">
        <circle data-stroke cx={C} cy={C} r={142} className="stroke-gold/60" strokeWidth={0.7} />
        <circle data-stroke cx={C} cy={C} r={134} className="stroke-gold/80" strokeWidth={0.8} />
        {Array.from({ length: 72 }, (_, i) => {
          const [x1, y1] = polar(134, i * 5);
          const [x2, y2] = polar(i % 3 ? 138 : 142, i * 5);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-gold/70" strokeWidth={0.5} />;
        })}
        {Array.from({ length: 8 }, (_, i) => {
          const [x, y] = polar(142, i * 45);
          return <circle key={i} cx={x} cy={y} r={i % 2 ? 1.8 : 3} className="fill-[#fff0c8]" />;
        })}
      </Layer>
      {/* square and diamond inside a ring of sixteen petals */}
      <Layer className="cg-l2">
        <circle data-stroke cx={C} cy={C} r={116} className="stroke-gold" strokeWidth={0.9} />
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d={lens(96, 116, i * 22.5, 6)} className="stroke-gold/70" strokeWidth={0.6} />
        ))}
        <polygon data-stroke points={pts(116, 4, 45)} className="stroke-gold/80" strokeWidth={0.8} />
        <polygon data-stroke points={pts(116, 4, 0)} className="stroke-gold/80" strokeWidth={0.8} />
      </Layer>
      {/* hexagram within a ring of twelve interlaced circles */}
      <Layer className="cg-l3">
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = polar(62, i * 30);
          return <circle key={i} cx={x} cy={y} r={30} className="stroke-gold/35" strokeWidth={0.5} />;
        })}
        <circle data-stroke cx={C} cy={C} r={92} className="stroke-gold/70" strokeWidth={0.7} />
        <polygon data-stroke points={pts(92, 3, 0)} className="stroke-[#ffe2a8]" strokeWidth={0.8} />
        <polygon data-stroke points={pts(92, 3, 180)} className="stroke-[#ffe2a8]" strokeWidth={0.8} />
      </Layer>
      {/* eight-pointed star over a sixteen-petal inner lotus */}
      <Layer className="cg-l4">
        <polygon data-stroke points={ring(8, 70, 30)} className="stroke-[#fff0c8]" strokeWidth={0.9} />
        <circle cx={C} cy={C} r={46} className="stroke-gold/60" strokeWidth={0.6} strokeDasharray="2 4" />
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d={lens(20, 44, i * 22.5, 7)} className="stroke-gold/60" strokeWidth={0.5} />
        ))}
      </Layer>
    </>
  );
}

/* Drifting golden motes (deterministic). Larger ones are softer — they read as nearer the eye. */
const motes = Array.from({ length: 18 }, (_, i) => ({
  x: (i * 41) % 100,
  y: 25 + ((i * 29) % 75),
  s: [2, 3, 2, 4, 2, 5][i % 6],
  dur: 10 + (i % 5) * 2.5,
  delay: -((i * 1.7) % 12),
  dx: ((i % 4) - 1.5) * 14,
}));

/** Place an overlay at (x%, y%) of the painting, optionally sized as a % of its width. */
const pos = (x: number, y: number, s?: string) => ({ ["--x" as string]: `${x}%`, ["--y" as string]: `${y}%`, ["--s" as string]: s });

/** Rings spreading on the water around (x%, y%) of the painting. */
function Ripples({ x, y, s }: { x: number; y: number; s: string }) {
  return (
    <svg viewBox="0 0 200 40" className="cg-fx cg-ripples" style={pos(x, y, s)}>
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={100} cy={20} rx={90} ry={14} className="cg-ripple stroke-[#ffd9a0]" fill="none" strokeWidth={0.9} style={{ animationDelay: `${i * -2}s` }} />
      ))}
    </svg>
  );
}

export function ConsultationPanels() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null); // nothing selected until hovered or tapped

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-cg-body]", start: "top 80%", once: true } });
        tl.from(".cg-arcs", { opacity: 0, duration: 1.6, ease: "power2.out" }, 0);
        tl.from("[data-cg-panel] .cg-dot", { opacity: 0, scale: 0.6, duration: 1.1, stagger: 0.14, ease: "expo.out", clearProps: "opacity,transform" }, 0.2);
        root.current?.querySelectorAll<SVGGeometryElement>("[data-cg-mandala] [data-stroke]").forEach((s) => {
          const len = s.getTotalLength();
          tl.fromTo(s, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2.4, ease: "power2.inOut", clearProps: "strokeDasharray,strokeDashoffset" }, 0.3);
        });
        tl.from("[data-cg-light]", { opacity: 0, duration: 2.2, stagger: 0.12, ease: "power2.out" }, 0.5);
        tl.from(".cg-layer", { scale: 0.9, opacity: 0, duration: 2.4, stagger: 0.15, ease: "expo.out" }, 0.3);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="advice-title" className="cg section-y relative isolate overflow-hidden text-ivory">
      {/* ── The painted portal, with live light, geometry, water and leaves laid over it ── */}
      <div aria-hidden className="cg-scene pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="cg-stage">
          <img
            src={srcFor("consult-portal", 1080)}
            srcSet={srcSetFor("consult-portal")}
            sizes="(min-width: 1024px) 100vw, 1100px"
            width={1672}
            height={941}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full"
          />
          <div data-cg-light className="cg-fx cg-add cg-rays" style={pos(73.1, 42.3)} />
          <div data-cg-mandala className="cg-fx cg-mandala" style={pos(73.1, 42.3)}>
            <Mandala />
          </div>
          <div data-cg-light className="cg-fx cg-add cg-core-light" style={pos(73.1, 42.3)} />
          {/* lotuses glowing: in the portal, and floating on the water */}
          <div data-cg-light className="cg-fx cg-add cg-glow" style={pos(73.1, 52.5, "11%")} />
          <div data-cg-light className="cg-fx cg-add cg-glow" style={{ ...pos(47.5, 85, "13%"), ["--d" as string]: "-2s" }} />
          {/* reflected light column and ripples */}
          <div data-cg-light className="cg-fx cg-reflect" style={pos(73.1, 73.5)} />
          <Ripples x={73.1} y={78} s="16%" />
          <Ripples x={47.5} y={90} s="24%" />
          <Ripples x={17.8} y={81.5} s="12%" />
          <img src="/images/consult-portal-leaves.webp" alt="" width={442} height={290} loading="lazy" decoding="async" className="cg-fx cg-leaves" />
          <div className="cg-fx cg-motes">
            {motes.map((m, i) => (
              <span
                key={i}
                className="cg-mote"
                style={{ left: `${m.x}%`, top: `${m.y}%`, width: m.s, height: m.s, animationDuration: `${m.dur}s`, animationDelay: `${m.delay}s`, ["--dx" as string]: `${m.dx}px` }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="shell relative">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <Label tone="light">Consultations</Label>
            <h2 id="advice-title" data-reveal="words" className="t-h2 mt-6">
              Choose your <em className="cg-gold-text">consultation.</em>
            </h2>
          </div>
          <p data-reveal="up" className="max-w-[24rem] text-ivory/80">
            Select a consultation, share your details and see the fee before you pay. We then call to fix your appointment.
          </p>
        </div>

        <div data-cg-body className="mt-12 grid items-center gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-10">
          {/* Semicircular selector. Each item is a zero-size anchor at its point on the arc; its circle, connector and
              panel hang off it, so the pointer stays inside one item all the way from circle to panel. */}
          <ul className="cg-orbit relative lg:col-span-7" onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(null)}>
            <svg aria-hidden viewBox="0 -120 125 240" fill="none" className="cg-arcs">
              <path d="M0 -120 V120" className="stroke-gold/35" strokeWidth={0.4} vectorEffect="non-scaling-stroke" />
              <path d="M0 -100 A100 100 0 0 1 0 100" className="stroke-gold" strokeWidth={1.3} vectorEffect="non-scaling-stroke" />
              <path d="M0 -100 A100 100 0 0 1 0 100" pathLength={100} className="cg-arc-flow stroke-[#fff0c8]" strokeWidth={2} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <path d="M0 -118 A118 118 0 0 1 0 118" className="cg-arc-drift stroke-gold/25" strokeWidth={0.6} strokeDasharray="1 5" vectorEffect="non-scaling-stroke" />
              <path d="M0 -78 A78 78 0 0 1 0 78" pathLength={100} className="cg-arc-drift cg-arc-drift-rev stroke-gold/25" strokeWidth={0.6} strokeDasharray="0.4 6" vectorEffect="non-scaling-stroke" />
              <path d="M0 -56 A56 56 0 0 1 0 56" className="stroke-gold/10" strokeWidth={0.6} vectorEffect="non-scaling-stroke" />
              {[-80, -40, 0, 40, 80].map((d) => (
                <circle key={d} cx={100 * Math.cos((d * Math.PI) / 180)} cy={100 * Math.sin((d * Math.PI) / 180)} r={1.1} className="fill-[#ffe2a8]" />
              ))}
            </svg>
            {panels.map(({ no, title, copy, to, Icon, img }, i) => {
              const a = (angles[i] * Math.PI) / 180;
              return (
                <li
                  key={no}
                  data-cg-panel
                  className="cg-item"
                  data-open={open === i || undefined}
                  style={{ ["--cx" as string]: Math.cos(a).toFixed(4), ["--sy" as string]: Math.sin(a).toFixed(4) }}
                >
                  <button type="button" className="cg-dot" aria-label={title} aria-expanded={open === i} aria-controls={`cg-card-${no}`} onClick={() => setOpen(open === i ? null : i)}>
                    <Icon aria-hidden className="size-[42%]" strokeWidth={1.2} />
                  </button>
                  <span aria-hidden className="cg-link" />
                  <TLink id={`cg-card-${no}`} to={to} className="cg-card">
                    <span className="cg-card-img">
                      <img src={srcFor(img, 640)} srcSet={srcSetFor(img)} sizes="12rem" alt="" loading="lazy" decoding="async" className="size-full object-cover" />
                    </span>
                    <span className="cg-card-body">
                      <span className="block font-serif text-[1.35rem] leading-[1.1] sm:text-[1.75rem]">{title}</span>
                      <span className="mt-1.5 block text-[0.85rem] leading-snug text-ivory/85 sm:text-[0.92rem]">{copy}</span>
                    </span>
                    <span aria-hidden className="cg-go">
                      <ArrowRight className="size-5" strokeWidth={1.8} />
                    </span>
                  </TLink>
                </li>
              );
            })}
          </ul>

          {/* an empty window: the painted arch shows through here */}
          <div aria-hidden className="cg-window lg:col-span-5" />
        </div>

        <p data-reveal="up" className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ivory/85">
          <ShieldCheck aria-hidden className="size-5 text-gold" strokeWidth={1.4} />
          Fees are shown before payment.
          <TLink to="/price-list" className="link-u inline-flex items-center gap-1.5 font-semibold text-gold">
            View the price list <ArrowRight aria-hidden className="size-4" strokeWidth={1.6} />
          </TLink>
        </p>
      </div>
    </section>
  );
}
