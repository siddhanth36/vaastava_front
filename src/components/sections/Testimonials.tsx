import { useEffect, useRef, useState } from "react";
import { Lotus } from "../ui/Lotus";
import { api, type Testimonial } from "../../lib/booking/api";
import { ScrollTrigger } from "../../lib/gsap";
import { useReducedMotion } from "../../hooks/useMediaQuery";

const bg4Set = "/images/bg4-960.webp 960w, /images/bg4-1536.webp 1536w";
const SPEED = 38; // px/s, right → left

/**
 * Homepage testimonials, managed in the CRM (Website → Testimonials). Only published, consented quotes are shown —
 * no ratings, nothing invented. With none published the section is not rendered at all.
 *
 * Marquee: every testimonial is rendered exactly once — no clones. A rAF loop moves each card and wraps it from the
 * left edge to the right end while it is off-screen, so the loop is seamless only when the real cards are wider than
 * the viewport plus one card. Otherwise (or with reduced motion) it falls back to a static, swipeable row.
 * Hover / focus / drag pause it; speed eases back in afterwards. Drag or swipe scrubs it; ←/→ nudge one card.
 */
export function Testimonials() {
  const [items, setItems] = useState<Testimonial[] | null>(null);
  const [inView, setInView] = useState(false);
  const [loop, setLoop] = useState(false);
  const reduced = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const visible = useRef(false);
  const ctl = useRef({ hover: false, focus: false, dragX: null as number | null, offset: 0, nudge: 0 });

  useEffect(() => {
    api.testimonials().then(setItems, () => setItems([]));
  }, []);

  useEffect(() => {
    if (!items?.length || !root.current) return;
    ScrollTrigger.refresh(); // the page below moved down when this section appeared
    const io = new IntersectionObserver(([e]) => {
      visible.current = !!e?.isIntersecting;
      if (visible.current) setInView(true);
    }, { rootMargin: "0px 0px -15% 0px" });
    io.observe(root.current);
    return () => io.disconnect();
  }, [items]);

  // Decide loop vs static row from real measurements; re-check on resize.
  useEffect(() => {
    const v = view.current;
    if (!v || !items || items.length < 2 || reduced) return setLoop(false);
    const measure = () => {
      const [a, b] = v.querySelectorAll<HTMLElement>(".testimonial-card");
      const step = b!.offsetLeft - a!.offsetLeft;
      setLoop(items.length * step >= v.clientWidth + step);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(v);
    return () => ro.disconnect();
  }, [items, reduced]);

  useEffect(() => {
    const v = view.current;
    if (!loop || !v) return;
    const cards = [...v.querySelectorAll<HTMLElement>(".testimonial-card")];
    const c = ctl.current;
    let vel = 0, last = performance.now(), raf = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const paused = c.hover || c.focus || c.dragX !== null;
      vel += ((paused ? 0 : SPEED) - vel) * Math.min(1, dt * 3); // ease to stop / ease back in
      const n = c.nudge * Math.min(1, dt * 6);
      c.nudge -= n;
      c.offset += vel * dt + n;
      if (visible.current) {
        const step = cards[1]!.offsetLeft - cards[0]!.offsetLeft, total = cards.length * step;
        const w = v.clientWidth, cardW = cards[0]!.offsetWidth;
        cards.forEach((card, i) => {
          const home = i * step;
          const x = ((((home - c.offset + step) % total) + total) % total) - step;
          const f = Math.max(0, 1 - Math.abs(x + cardW / 2 - w / 2) / (w / 2)); // 1 at centre → 0 at edges
          card.style.transform = `translate3d(${x - home}px,0,0) scale(${0.93 + 0.07 * f})`;
          card.style.setProperty("--f", f.toFixed(3));
        });
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      cards.forEach((card) => { card.style.transform = ""; card.style.removeProperty("--f"); });
    };
  }, [loop]);

  if (!items?.length) return null;

  const c = ctl.current;
  const step = () => {
    const [a, b] = view.current?.querySelectorAll<HTMLElement>(".testimonial-card") ?? [];
    return a && b ? b.offsetLeft - a.offsetLeft : 0;
  };
  const loopHandlers = loop
    ? {
        onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType === "mouse") c.hover = true; },
        onPointerLeave: () => { c.hover = false; c.dragX = null; },
        onPointerDown: (e: React.PointerEvent) => { c.dragX = e.clientX; },
        onPointerMove: (e: React.PointerEvent) => {
          if (c.dragX === null) return;
          c.offset -= e.clientX - c.dragX;
          c.dragX = e.clientX;
        },
        onPointerUp: () => { c.dragX = null; },
        onPointerCancel: () => { c.dragX = null; },
        onFocus: (e: React.FocusEvent<HTMLElement>) => { c.focus = e.currentTarget.matches(":focus-visible"); }, // keyboard only; a click/drag shouldn't leave it stuck
        onBlur: () => { c.focus = false; },
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key === "ArrowRight") c.nudge += step();
          else if (e.key === "ArrowLeft") c.nudge -= step();
        },
      }
    : {};

  return (
    <section ref={root} aria-labelledby="testimonials-title" className="testimonials relative isolate overflow-hidden text-ivory" data-in={inView || undefined}>
      <div aria-hidden className="absolute inset-0 -z-10">
        <img src="/images/bg4-1536.webp" srcSet={bg4Set} sizes="100vw" alt="" width={1536} height={1024} loading="lazy" decoding="async" className="img-cover object-[62%_bottom]" />
        <div className="testimonials-veil absolute inset-0" />
      </div>

      <div className="shell section-y">
        <div className="max-w-[34rem]">
          <p className="t-label flex items-center gap-3 text-champagne">
            <Lotus className="w-8" draw={false} strokeWidth={1.3} /> Testimonials
          </p>
          <h2 id="testimonials-title" className="t-h2 mt-6">
            In their <em className="cta-em">own words.</em>
          </h2>
        </div>

        <div
          ref={view}
          className="testimonial-marquee mt-14"
          data-loop={loop || undefined}
          role="region"
          aria-label={loop ? "Customer testimonials — moving; hover, focus or drag to pause, arrow keys to move" : "Customer testimonials"}
          tabIndex={0}
          {...loopHandlers}
        >
          <ul className="testimonial-row">
            {items.map((t, i) => (
              <li key={t.id} className="testimonial-card" style={{ transitionDelay: `${Math.min(i, 4) * 110}ms` }}>
                <figure className="flex h-full flex-col">
                  <span aria-hidden className="font-serif text-6xl leading-[0.6] text-champagne/70">“</span>
                  <blockquote className="mt-4 flex-1 text-[1.05rem] leading-relaxed text-ivory/90">{t.body}</blockquote>
                  <figcaption className="mt-8 border-t border-champagne/25 pt-5">
                    <span className="block font-serif text-2xl text-ivory">{t.customerName}</span>
                    {t.serviceCategory && <span className="t-label mt-1 block text-champagne/85">{t.serviceCategory}</span>}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
