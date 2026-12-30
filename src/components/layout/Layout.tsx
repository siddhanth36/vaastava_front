import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { Nav } from "../navigation/Nav";
import { Footer } from "./Footer";
import { Preloader } from "./Preloader";
import { ConsentBanner } from "./ConsentBanner";
import { ScrollTrigger } from "../../lib/gsap";
import { useApp } from "./AppContext";

export function Layout({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();
  const { lenis } = useApp();

  // Back/forward navigation lands at the top of the new page.
  useEffect(() => {
    if (!hash) {
      lenis.current?.scrollTo(0, { immediate: true });
      window.scrollTo(0, 0);
    }
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname, hash, lenis]);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Preloader />
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      <ConsentBanner />
    </>
  );
}
