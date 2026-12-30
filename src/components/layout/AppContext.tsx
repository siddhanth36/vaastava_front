import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../../lib/gsap";

type AppCtx = {
  /** true once the preloader has handed over to the page */
  introDone: boolean;
  setIntroDone: (v: boolean) => void;
  lenis: React.RefObject<Lenis | null>;
  /** Navigate with the architectural curtain transition. */
  go: (to: string) => void;
  scrollTo: (target: string | number | HTMLElement, offset?: number) => void;
  lockScroll: (locked: boolean) => void;
};

const Ctx = createContext<AppCtx | null>(null);

export function useApp() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useApp must be used within <AppProvider>");
  return c;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [introDone, setIntroDone] = useState(false);
  const lenis = useRef<Lenis | null>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const navigate = useNavigate();
  const location = useLocation();

  /* Smooth scroll — Lenis drives the scroll, GSAP's ticker drives Lenis, ScrollTrigger listens. */
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const l = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), anchors: false });
    lenis.current = l;
    l.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => l.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      l.destroy();
      lenis.current = null;
    };
  }, []);

  const scrollTo = useCallback((target: string | number | HTMLElement, offset = 0) => {
    const l = lenis.current;
    if (l) {
      l.scrollTo(target as never, { offset, duration: 1.6 });
      return;
    }
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (typeof el === "number") window.scrollTo({ top: el });
    else if (el instanceof HTMLElement) el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, []);

  const lockScroll = useCallback((locked: boolean) => {
    const l = lenis.current;
    if (l) (locked ? l.stop() : l.start());
    document.documentElement.style.overflow = locked ? "hidden" : "";
  }, []);

  const go = useCallback(
    (to: string) => {
      if (busy.current) return;
      const [path, hash] = to.split("#");
      const samePage = path === "" || path === location.pathname;
      if (samePage) {
        if (hash) scrollTo(`#${hash}`, -40);
        else scrollTo(0);
        return;
      }
      const el = curtain.current;
      const finish = () => {
        navigate(to);
        lenis.current?.scrollTo(0, { immediate: true });
        window.scrollTo(0, 0);
      };
      if (!el || prefersReducedMotion()) {
        finish();
        return;
      }
      busy.current = true;
      const label = el.querySelector("[data-curtain-label]");
      gsap
        .timeline({ defaults: { ease: "power4.inOut" } })
        .set(el, { visibility: "visible" })
        .fromTo(el, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.7 })
        .fromTo(label, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, "-=0.25")
        .add(() => {
          finish();
          requestAnimationFrame(() => ScrollTrigger.refresh());
        })
        .to(label, { opacity: 0, duration: 0.25 }, "+=0.08")
        .to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.75 })
        .set(el, { visibility: "hidden" })
        .add(() => {
          busy.current = false;
        });
    },
    [location.pathname, navigate, scrollTo],
  );

  /* Hash links after navigation, e.g. /#method */
  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash;
    const t = setTimeout(() => scrollTo(id, -40), 120);
    return () => clearTimeout(t);
  }, [location, scrollTo]);

  const value = useMemo(
    () => ({ introDone, setIntroDone, lenis, go, scrollTo, lockScroll }),
    [introDone, go, scrollTo, lockScroll],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <div
        ref={curtain}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center bg-indigo text-ivory"
        style={{ visibility: "hidden", clipPath: "inset(100% 0 0 0)" }}
      >
        <div data-curtain-label className="flex flex-col items-center gap-5">
          <svg width="56" height="56" viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="1">
            <rect x="4.5" y="4.5" width="47" height="47" />
            <path d="M20.17 4.5v47M35.83 4.5v47M4.5 20.17h47M4.5 35.83h47" />
            <rect x="20.17" y="20.17" width="15.66" height="15.66" className="fill-gold" stroke="none" />
          </svg>
          <span className="t-label">Vaastava</span>
        </div>
      </div>
    </Ctx.Provider>
  );
}
