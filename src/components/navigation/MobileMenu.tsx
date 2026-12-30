import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { nav, site } from "../../data/site";
import { TLink } from "../ui/TLink";
import { gsap, useGSAP, prefersReducedMotion } from "../../lib/gsap";
import { useApp } from "../layout/AppContext";

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const { lockScroll } = useApp();
  const { pathname } = useLocation();

  useGSAP(
    () => {
      const el = root.current!;
      tl.current = gsap
        .timeline({ paused: true, defaults: { ease: "expo.out" } })
        .set(el, { visibility: "visible" })
        .fromTo(el, { clipPath: "circle(0% at calc(100% - 3rem) 2.4rem)" }, { clipPath: "circle(150% at calc(100% - 3rem) 2.4rem)", duration: 1.1, ease: "power4.inOut" })
        .from("[data-m-link]", { yPercent: 110, duration: 1.1, stagger: 0.05 }, 0.45)
        .from("[data-m-fade]", { opacity: 0, y: 16, duration: 0.9, stagger: 0.06 }, 0.7);
    },
    { scope: root },
  );

  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    lockScroll(open);
    if (open) {
      if (prefersReducedMotion()) t.progress(1);
      else t.timeScale(1).play();
      requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true }));
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
        if (e.key === "Tab" && root.current) {
          const f = root.current.querySelectorAll<HTMLElement>("a,button");
          const first = f[0];
          const last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    } else if (t.progress() > 0) {
      if (prefersReducedMotion()) t.progress(0);
      else t.timeScale(1.8).reverse();
    }
  }, [open, lockScroll, onClose]);

  return (
    <div
      ref={root}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      aria-hidden={!open}
      inert={!open}
      className="fixed inset-0 z-[55] flex flex-col overflow-y-auto bg-cream text-ink xl:hidden"
      style={{ visibility: "hidden" }}
    >
      <div className="shell flex min-h-full flex-col pb-10 pt-[calc(var(--nav-h)+2rem)]">
        <ul className="flex flex-col">
          {nav.map((item, i) => (
            <li key={item.label} className="border-b border-saffron/25">
              <div className="overflow-hidden">
                <TLink
                  data-m-link
                  to={item.to}
                  onClick={onClose}
                  aria-current={pathname === item.to ? "page" : undefined}
                  className="flex items-baseline gap-4 py-3 font-serif text-[clamp(2.1rem,8vw,3.6rem)] leading-[1.05]"
                >
                  <span className="t-label w-6 text-terracotta-ink">{String(i + 1).padStart(2, "0")}</span>
                  {item.label}
                </TLink>
              </div>
              {item.children && (
                <ul data-m-fade className="-mt-1 mb-4 ml-10 grid grid-cols-2 gap-x-4 gap-y-1">
                  {item.children.map((c) => (
                    <li key={c.to}>
                      <TLink to={c.to} onClick={onClose} className="block py-2 text-sm text-ink-soft">
                        {c.label}
                      </TLink>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>

        <div data-m-fade className="mt-10 flex flex-wrap gap-3">
          <TLink to="/book" onClick={onClose} className="btn btn-bronze">
            Book a consultation
          </TLink>
          <TLink to="/login" onClick={onClose} className="btn btn-ghost text-ink">
            Login
          </TLink>
          <TLink to="/book/track" onClick={onClose} className="btn btn-ghost text-ink">
            Track your booking
          </TLink>
        </div>

        <div data-m-fade className="mt-auto grid gap-1 pt-12 text-sm text-ink-soft">
          <a href={site.phoneHref} className="text-lg text-ink">{site.phone}</a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <p className="t-label mt-4 text-terracotta-ink">Mysuru · {site.coords.label}</p>
        </div>
      </div>
    </div>
  );
}
