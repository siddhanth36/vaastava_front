import { useEffect, useId, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { nav } from "../../data/site";
import { TLink } from "../ui/TLink";
import { Logo } from "../ui/Mark";
import { Magnetic } from "../ui/Magnetic";
import { MobileMenu } from "./MobileMenu";
import { useApp } from "../layout/AppContext";
import { gsap, useGSAP } from "../../lib/gsap";

/** Routes whose first screen is dark, so the transparent nav uses light text. */
const darkHero = (path: string) => path === "/" || path.startsWith("/consultation") || path === "/yogadhan";

export function Nav() {
  const { pathname } = useLocation();
  const { introDone } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const dropId = useId();
  const closeTimer = useRef<number>(0);

  useEffect(() => {
    // The bar stays locked in place; scrolling only switches it to its solid style.
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handler, { passive: true });
    handler();
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    setDropOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!dropOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDropOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dropOpen]);

  // Entrance after preloader
  useGSAP(
    () => {
      if (!introDone || !bar.current) return;
      gsap.from(bar.current.querySelectorAll("[data-nav-in]"), {
        y: -24,
        opacity: 0,
        duration: 1.2,
        stagger: 0.05,
        ease: "expo.out",
        delay: 0.35,
        clearProps: "all",
      });
    },
    { dependencies: [introDone], scope: bar },
  );

  const light = darkHero(pathname) && !scrolled && !menuOpen;
  const solid = scrolled && !menuOpen;
  const isActive = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to.split("/").slice(0, 2).join("/")));

  const openDrop = () => {
    window.clearTimeout(closeTimer.current);
    setDropOpen(true);
  };
  const closeDropSoon = () => {
    closeTimer.current = window.setTimeout(() => setDropOpen(false), 160);
  };

  return (
    <>
      <header
        ref={bar}
        className={`fixed inset-x-0 top-0 z-[60] transition-[background-color,color,border-color] duration-700 ease-[var(--ease-out-expo)] ${light ? "text-ivory" : "text-cocoa"} [--link-line:var(--color-saffron)] ${
          solid ? "border-b border-saffron/25 bg-ivory/88 backdrop-blur-md" : "border-b border-transparent bg-transparent"
        }`}
      >
        <nav aria-label="Primary" className="shell flex h-[var(--nav-h)] items-center justify-between gap-6">
          <TLink to="/" data-nav-in aria-label="Vaastava — home" className={`relative z-[2] shrink-0 transition-opacity duration-700 ${pathname === "/" && !scrolled && !menuOpen ? "lg:pointer-events-none lg:opacity-0" : ""}`}>
            <Logo />
          </TLink>

          <ul className="hidden items-center gap-[clamp(1rem,1.6vw,2rem)] xl:flex" data-nav-in>
            {nav.map((item) =>
              item.children ? (
                <li key={item.label} className="relative" onMouseEnter={openDrop} onMouseLeave={closeDropSoon}>
                  <button
                    type="button"
                    aria-expanded={dropOpen}
                    aria-controls={dropId}
                    onClick={() => setDropOpen((o) => !o)}
                    className={`flex items-center gap-1 py-3 font-serif text-[0.82rem] font-medium tracking-[0.04em] ${isActive("/consultation") ? (light ? "text-gold" : "text-terracotta-ink") : ""}`}
                  >
                    {item.label}
                    <ChevronDown aria-hidden className={`size-3.5 transition-transform duration-500 ${dropOpen ? "rotate-180" : ""}`} />
                  </button>
                  <div
                    id={dropId}
                    hidden={!dropOpen}
                    className="absolute left-1/2 top-full w-[34rem] -translate-x-1/2 pt-3"
                    onFocus={openDrop}
                    onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setDropOpen(false)}
                  >
                    <div className="grain overflow-hidden rounded-[4px] border border-saffron/20 bg-ivory text-ink shadow-[0_30px_80px_-30px_rgba(19,17,15,0.35)]">
                      <div className="grid grid-cols-2">
                        {item.children.map((c, i) => (
                          <TLink
                            key={c.to}
                            to={c.to}
                            className={`group flex flex-col gap-1 border-charcoal/10 p-6 transition-colors duration-500 hover:bg-peach/60 ${
                              i % 2 === 0 ? "border-r" : ""
                            } ${i < 2 ? "border-b" : ""}`}
                          >
                            <span className="t-label text-bronze-ink">0{i + 1}</span>
                            <span className="font-serif text-[1.9rem] leading-none transition-transform duration-500 group-hover:translate-x-1">{c.label}</span>
                            <span className="t-small text-ink-muted">{c.note}</span>
                          </TLink>
                        ))}
                      </div>
                    </div>
                  </div>
                </li>
              ) : (
                <li key={item.to}>
                  <TLink
                    to={item.to}
                    aria-current={isActive(item.to) ? "page" : undefined}
                    className={`link-r py-3 font-serif text-[0.82rem] font-medium tracking-[0.04em] ${isActive(item.to) ? (light ? "text-gold" : "text-terracotta-ink") : ""}`}
                  >
                    {item.label}
                  </TLink>
                </li>
              ),
            )}
          </ul>

          <div className="relative z-[2] flex items-center gap-3" data-nav-in>
            <TLink
              to="/login"
              aria-current={pathname === "/login" || pathname.startsWith("/client") ? "page" : undefined}
              className={`link-r hidden py-3 font-serif text-[0.82rem] font-medium tracking-[0.04em] sm:mr-2 sm:inline-block ${pathname === "/login" || pathname.startsWith("/client") ? (light ? "text-gold" : "text-terracotta-ink") : ""}`}
            >
              Login
            </TLink>
            <span className="hidden sm:inline-flex">
              <Magnetic>
                <TLink
                  to="/book"
                  className="btn btn-bronze min-h-11 px-5"
                >
                  <span>Book a consultation</span>
                </TLink>
              </Magnetic>
            </span>
            <button
              type="button"
              className="group flex h-11 items-center gap-3 xl:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span className="t-label">{menuOpen ? "Close" : "Menu"}</span>
              <span aria-hidden className="relative block h-3 w-7">
                <span className={`absolute left-0 h-px w-full bg-current transition-transform duration-500 ${menuOpen ? "top-1.5 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 h-px bg-current transition-all duration-500 ${menuOpen ? "top-1.5 w-full -rotate-45" : "top-3 w-2/3 group-hover:w-full"}`} />
              </span>
            </button>
          </div>
        </nav>
      </header>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
