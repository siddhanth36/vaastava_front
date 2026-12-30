import type { RefObject } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "../../lib/gsap";

/**
 * One declarative motion system for every page.
 *
 *  data-reveal="up"      fade + rise (siblings batch-stagger)
 *  data-reveal="split"   line-masked text reveal
 *  data-reveal="words"   word-by-word rise, for display headlines
 *  data-reveal="clip"    architectural wipe for image frames (child <img> settles from 1.2×)
 *  data-reveal="line"    hairline drawn from the left
 *  data-parallax="0.12"  scrubbed vertical drift (fraction of element height)
 *  data-draw             SVG strokes draw on enter
 *
 * Elements are never hidden by CSS, so content is fully present without JS or with reduced motion.
 */
export function useScrollAnimations(scope: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = <T extends Element = HTMLElement>(sel: string) => Array.from(root.querySelectorAll<T & Element>(sel)) as T[];
        const start = "top 86%";

        // Rise
        const ups = q<HTMLElement>('[data-reveal="up"]');
        if (ups.length) gsap.set(ups, { opacity: 0, y: 36 });
        if (ups.length) ScrollTrigger.batch(ups, {
          start,
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { opacity: 1, y: 0, duration: 1.3, stagger: 0.09, ease: "expo.out", overwrite: true }),
        });

        // Line-masked text
        q<HTMLElement>('[data-reveal="split"]').forEach((el) => {
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 105,
                duration: 1.35,
                stagger: 0.085,
                ease: "expo.out",
                scrollTrigger: { trigger: el, start, once: true },
              }),
          });
        });

        // Word-level display headlines
        q<HTMLElement>('[data-reveal="words"]').forEach((el) => {
          SplitText.create(el, {
            type: "words,lines",
            mask: "lines",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.words, {
                yPercent: 110,
                rotate: 4,
                duration: 1.4,
                stagger: 0.06,
                ease: "expo.out",
                scrollTrigger: { trigger: el, start: "top 88%", once: true },
              }),
          });
        });

        // Image frames
        q<HTMLElement>('[data-reveal="clip"]').forEach((el) => {
          const dir = el.dataset.from ?? "bottom";
          const from =
            dir === "left" ? "inset(0 100% 0 0)" : dir === "right" ? "inset(0 0 0 100%)" : dir === "top" ? "inset(0 0 100% 0)" : "inset(100% 0 0 0)";
          // Parallaxed images keep their CSS over-scale; only static images get the settle.
          const img = el.querySelector("img:not([data-parallax])");
          const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 88%", once: true } });
          tl.fromTo(el, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" });
          if (img) tl.fromTo(img, { scale: 1.22 }, { scale: 1, duration: 2, ease: "expo.out" }, 0.1);
        });

        // Hairlines
        q<HTMLElement>('[data-reveal="line"]').forEach((el) => {
          gsap.fromTo(
            el,
            { scaleX: 0, transformOrigin: el.dataset.origin ?? "left center" },
            { scaleX: 1, duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 92%", once: true } },
          );
        });

        // Parallax drift
        q<HTMLElement>("[data-parallax]").forEach((el) => {
          const amt = parseFloat(el.dataset.parallax || "0.12");
          gsap.fromTo(
            el,
            { yPercent: -amt * 100 },
            {
              yPercent: amt * 100,
              ease: "none",
              scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });

        // SVG strokes
        q<SVGGeometryElement>("[data-draw] path, [data-draw] line, [data-draw] rect, [data-draw] circle, [data-draw] polyline").forEach(
          (shape) => {
            if (shape.closest("[data-draw-skip]")) return;
            let len = 0;
            try {
              len = shape.getTotalLength();
            } catch {
              return;
            }
            const host = shape.closest<HTMLElement | SVGElement>("[data-draw]")!;
            gsap.fromTo(
              shape,
              { strokeDasharray: len, strokeDashoffset: len },
              {
                strokeDashoffset: 0,
                duration: 2.2,
                ease: "power2.inOut",
                delay: Math.random() * 0.4,
                scrollTrigger: { trigger: host, start: "top 85%", once: true },
              },
            );
          },
        );
      });

      return () => mm.revert();
    },
    { scope, dependencies: deps, revertOnUpdate: true },
  );
}

/**
 * The same "up" reveal for content that renders after data loads (e.g. the live General Consultation list), which the
 * page-level pass above never saw. Marks are `data-reveal-late="up"`, so nothing is animated twice.
 */
export function useLateReveal(scope: RefObject<HTMLElement | null>, ready: boolean) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root || !ready) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const ups = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal-late="up"]'));
        if (!ups.length) return;
        gsap.set(ups, { opacity: 0, y: 36 });
        ScrollTrigger.batch(ups, {
          start: "top 86%",
          once: true,
          onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.3, stagger: 0.09, ease: "expo.out", overwrite: true }),
        });
      });
      return () => mm.revert();
    },
    { scope, dependencies: [ready], revertOnUpdate: true },
  );
}
