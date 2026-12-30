import { useRef, useState, type CSSProperties } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "../../lib/gsap";
import { useApp } from "./AppContext";
import { Picture } from "../ui/Picture";
import { chakras, leaves, mandalaMask } from "../hero/Hero";

const SEEN_KEY = "vaastava:intro-seen";
const AXIS = 62.2; // chakra axis, % of artwork width (same as Hero)
const HEART = 60.6; // camera target, % of artwork height
const FIG_H = 0.3; // figure height as a fraction of the artwork

function hasSeen() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

/** n lotus petals between radii r1..r2, as one path. */
function petals(n: number, r1: number, r2: number, offset = 0) {
  const m = (r1 + r2) / 2;
  const w = Math.min(12, (Math.PI * m) / n);
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + offset;
    const p = (x: number, y: number) => `${(x * Math.cos(a) - y * Math.sin(a)).toFixed(1)} ${(x * Math.sin(a) + y * Math.cos(a)).toFixed(1)}`;
    return `M${p(0, -r1)}Q${p(w, -m)} ${p(0, -r2)}Q${p(-w, -m)} ${p(0, -r1)}`;
  }).join("");
}

const DOWN = "M-17 -10H17L0 18Z";
const RING = (r: number) => `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

/** Traditional petal count + inner yantra, root → crown. Colours/positions come from the hero. */
const symbols = [
  { n: 4, inner: "M-15 -15H15V15H-15Z M-11 -5H11L0 12Z" }, // Muladhara: square, triangle
  { n: 6, inner: "M-15 -2A15 15 0 0 0 15 -2A20 20 0 0 1 -15 -2Z" }, // Svadhisthana: crescent
  { n: 10, inner: DOWN }, // Manipura
  { n: 12, inner: "M0 -18L15.6 9H-15.6Z M0 18L15.6 -9H-15.6Z" }, // Anahata: hexagram
  { n: 16, inner: DOWN + RING(8) }, // Vishuddha
  { n: 2, inner: RING(10) + "M-7 -3H7L0 9Z", offset: Math.PI / 2 }, // Ajna
  { n: 32, inner: RING(14) + RING(4) }, // Sahasrara
];
const points = [...chakras].reverse().map(([top, color], i) => ({ top, color, ...symbols[i] }));

const silhouetteMask: CSSProperties = {
  // The hero mask hides the figure; excluding it from a solid layer leaves only the figure.
  maskImage: "url(/images/hero-mandala-mask.png), linear-gradient(#000,#000)",
  WebkitMaskImage: "url(/images/hero-mandala-mask.png), linear-gradient(#000,#000)",
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
  maskComposite: "exclude",
  WebkitMaskComposite: "xor",
  clipPath: "inset(46% 28% 23.8% 52.5%)", // figure only, not the platform
  transformOrigin: `${AXIS}% 76.2%`, // rim grows up and out, not below the seat
};

/**
 * Native cinematic intro, once per session, homepage only. Everything lives in the hero's own 16:9
 * artwork box (identical geometry), so the chakras, figure and mandala sit exactly where the hero's
 * do and the final frame dissolves into the real, already-mounted hero.
 */
export function Preloader() {
  const { setIntroDone } = useApp();
  const [on, setOn] = useState(() => !hasSeen() && location.pathname === "/" && !prefersReducedMotion());
  const root = useRef<HTMLDivElement>(null);
  const skip = useRef<() => void>(() => {});

  useGSAP(
    () => {
      if (!on) {
        setIntroDone(true);
        return;
      }
      const done = () => {
        try {
          sessionStorage.setItem(SEEN_KEY, "1");
        } catch {
          /* storage unavailable — intro will simply play again */
        }
        setIntroDone(true);
        setOn(false);
      };
      const out = () => {
        setIntroDone(true);
        gsap.to(root.current, { opacity: 0, duration: 0.7, ease: "power2.out", onComplete: done, overwrite: true });
      };
      try {
        const q = gsap.utils.selector(root);
        const box = q("[data-box]")[0].getBoundingClientRect();
        // Camera: start close on the heart centre, pull back to the hero's exact framing.
        const px = box.left + (AXIS / 100) * box.width;
        const py = box.top + (HEART / 100) * box.height;
        const zoom = gsap.utils.clamp(1.3, 3.5, (0.5 * innerHeight) / (FIG_H * box.height));
        gsap.set("[data-stage]", { transformOrigin: `${px}px ${py}px`, x: innerWidth / 2 - px, y: innerHeight / 2 - py, scale: zoom });

        const tl = gsap.timeline({ defaults: { ease: "power2.inOut" }, onComplete: done });
        tl
          // 1 · darkness, then a point of light
          .fromTo("[data-bindu]", { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.6, ease: "power2.out" }, 0.9)
          // 2 · chakras awaken, root → crown
          .fromTo("[data-chakra]", { scale: 1.5, rotate: -40, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 1.5, ease: "expo.out", stagger: 0.55 }, 2.3)
          .fromTo("[data-glow]", { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 0.6, duration: 1.8, ease: "power2.out", stagger: 0.55 }, 2.3)
          .to("[data-bindu]", { opacity: 0, duration: 1.4 }, 3.2)
          // 3 · figure, golden mandala behind, camera pulls back
          .fromTo("[data-rim]", { opacity: 0 }, { opacity: 0.9, duration: 2.4 }, 5.2)
          .fromTo("[data-body]", { opacity: 0 }, { opacity: 1, duration: 2.6 }, 5.4)
          .fromTo("[data-mandala]", { clipPath: "circle(0% at 50% 50%)", scale: 0.82, rotate: -50, opacity: 0 },
            { clipPath: "circle(71% at 50% 50%)", scale: 1, rotate: 0, opacity: 0.85, duration: 3.6, ease: "power3.out" }, 5.8)
          .fromTo("[data-mglow]", { opacity: 0 }, { opacity: 0.8, duration: 3 }, 6.2)
          .to("[data-stage]", { x: 0, y: 0, scale: 1, duration: 5, ease: "power3.inOut" }, 5.4)
          // 4 · sunrise, architecture, water, greenery
          .fromTo("[data-art]", { opacity: 0 }, { opacity: 1, duration: 3, ease: "power1.inOut" }, 7.6)
          .fromTo("[data-veil]", { scale: 1, opacity: 1 }, { scale: 7, opacity: 0, duration: 3.4, ease: "power2.in" }, 7.6)
          .fromTo("[data-dawn]", { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 0.7, duration: 3, ease: "power2.out" }, 7.6)
          .to("[data-dawn]", { opacity: 0.3, duration: 1.6 }, 10.6)
          // the painted figure and chakras take over from the drawn ones
          .to("[data-body], [data-rim]", { opacity: 0, duration: 1.6 }, 9.8)
          .to("[data-chakra], [data-glow]", { opacity: 0, duration: 1.4, stagger: 0.08 }, 10.2)
          .fromTo("[data-shade]", { opacity: 0 }, { opacity: 1, duration: 1.4 }, 10.4)
          // 5 · the real hero settles behind, then the intro dissolves into it
          .call(() => setIntroDone(true), [], 8.6)
          .to(root.current, { opacity: 0, duration: 1.8, ease: "power2.inOut" }, 11.4);

        skip.current = () => {
          tl.kill();
          out();
        };
      } catch {
        done(); // never leave the visitor on a black screen
      }
    },
    { scope: root, dependencies: [on] },
  );

  if (!on) return null;

  return (
    <div ref={root} data-lenis-prevent aria-label="Vaastava intro" className="fixed inset-0 z-[100] overflow-hidden bg-black">
      <style>{"html{overflow:hidden}"}</style>
      <div data-stage aria-hidden className="absolute inset-0 will-change-transform">
        {/* Same box geometry as the hero's artwork (Hero.tsx) — keep in sync. */}
        <div className="absolute inset-x-0 top-0 h-[36svh] min-h-[250px] overflow-hidden lg:h-[max(100svh,640px)]">
          <div data-box className="absolute inset-y-0 left-1/2 aspect-video h-full -translate-x-[62%] lg:inset-y-auto lg:top-1/2 lg:h-auto lg:w-[max(100%,calc(max(100svh,640px)*16/9))] lg:-translate-x-1/2 lg:-translate-y-1/2">
            <div data-art className="absolute inset-0 opacity-0">
              <Picture name="hero-sanctuary" alt="" priority sizes="(min-width:1024px) 100vw, 180vw" className="absolute inset-0 h-full w-full" />
              {leaves.map((p, i) => (
                <img key={i} src={`/images/hero-leaves-${i}.webp`} alt="" decoding="async" className="absolute max-w-none" style={{ left: `${p.l}%`, top: `${p.t}%`, width: `${p.w}%`, height: `${p.h}%` }} />
              ))}
              {/* Darkness recedes outward from the sun */}
              <div data-veil className="absolute inset-0 origin-[76.5%_58.5%] bg-[radial-gradient(circle_at_76.5%_58.5%,transparent_3%,#000_16%)]" />
            </div>
            <span data-dawn className="absolute left-[76.5%] top-[58.5%] size-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,206,130,.55),rgba(232,150,70,.18)_35%,transparent_62%)] opacity-0 mix-blend-screen" />

            <div className="absolute inset-0 mix-blend-screen" style={mandalaMask}>
              <span data-mglow className="absolute left-[60.75%] top-[49.11%] aspect-square w-[44%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,226,170,.42),rgba(232,170,90,.16)_40%,transparent_68%)] opacity-0" />
              <div className="absolute left-[60.75%] top-[49.11%] aspect-square w-[33.75%] -translate-x-1/2 -translate-y-1/2">
                <img data-mandala src="/images/hero-mandala.svg" alt="" width={1000} height={1000} className="h-full w-full opacity-0" />
              </div>
            </div>

            <div data-rim className="absolute inset-0 scale-[1.012] bg-[radial-gradient(circle_at_62%_50%,#ffd79a,#c98a3e_60%)] opacity-0" style={silhouetteMask} />
            <div data-body className="absolute inset-0 bg-[linear-gradient(180deg,#2e231a,#14100b_75%)] opacity-0" style={silhouetteMask} />

            <span data-bindu className="absolute size-[5%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#fff6e0_0,rgba(255,214,150,.5)_8%,rgba(232,170,90,.12)_30%,transparent_65%)] opacity-0" style={{ left: `${AXIS}%`, top: `${HEART}%` }} />
            {points.map(({ top, color }) => (
              <span key={`g${top}`} data-glow className="absolute aspect-square w-[5.5%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 mix-blend-screen" style={{ left: `${AXIS}%`, top: `${top}%`, background: `radial-gradient(circle, ${color}, transparent 62%)` }} />
            ))}
            {points.map(({ top, color, n, inner, offset }) => (
              <div key={top} data-chakra className="absolute aspect-square w-[2.2%] -translate-x-1/2 -translate-y-1/2 opacity-0" style={{ left: `${AXIS}%`, top: `${top}%` }}>
                <svg viewBox="-50 -50 100 100" className="h-full w-full overflow-visible" fill="none" stroke={color} strokeWidth={3} strokeLinejoin="round">
                  <circle r={46} strokeOpacity={0.7} />
                  <path d={petals(n, 29, 46, offset)} fill={color} fillOpacity={0.2} />
                  <circle r={27} />
                  <path d={inner} stroke="#fff4dc" strokeWidth={2.4} />
                </svg>
              </div>
            ))}
          </div>
          {/* Hero's legibility shade, so the final frame matches */}
          <div data-shade className="absolute inset-0 bg-[linear-gradient(0deg,#000_2%,transparent_45%)] opacity-0 lg:bg-[linear-gradient(90deg,#000_0%,#000_26%,rgba(0,0,0,.6)_40%,transparent_55%)]" />
        </div>
      </div>
      <button
        type="button"
        onClick={() => skip.current()}
        className="t-label absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-[var(--gutter)] p-2 text-ivory/60 transition-colors hover:text-ivory focus-visible:text-ivory"
      >
        Skip intro
      </button>
    </div>
  );
}
