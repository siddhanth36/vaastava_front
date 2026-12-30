# Vaastava — website

React 19 · TypeScript · Vite · Tailwind CSS v4 · GSAP (ScrollTrigger, SplitText) · Lenis · React Three Fiber (hero only)

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build → dist/
npm run preview
npm run images     # re-download + regenerate responsive WebP sets (needs Python + Pillow)
```

## Structure

```
src/
  components/
    animations/useScrollAnimations.ts   one declarative motion system (data-reveal / data-parallax / data-draw)
    hero/Hero.tsx                       homepage hero
    three/HeroScene.tsx                 WebGL Vastu mandala (lazy, desktop + WebGL2 + motion allowed only)
    layout/                             AppContext (Lenis, curtain transitions), Preloader, Page, PageHero, Footer
    navigation/                         Nav (dropdown), MobileMenu (focus-trapped overlay)
    sections/                           homepage sections, reused on inner pages
    ui/                                 Button, TLink, Picture, Mark/Logo, MandalaPlan (SVG fallback), Magnetic
  data/                                 site content (Vastu consultation prices live in the booking database)
  pages/                                route components (lazy-loaded except Home)
  styles/index.css                      design tokens (@theme) + base + components
```

## Content sources

All business content was taken from the live vaastava.com: contact details, social links, consultant
biography and sayings, service process and audit lists, home per-sq-ft charges, the four published
articles, and service prices/durations from the BookingPress booking system.

## Consultation booking (Phase 1)

All consultation CTAs open the in-app booking flow; nothing links to the old WordPress booking pages.

| Route | Page |
|---|---|
| `/book` | Hub: Home · Office / Commercial · Factory · Low-income families (+ Yogadhan enquiry) |
| `/book/:category[?service=code]` | 01 Select → 02 Details → 03 Upload (skipped when no floor plan is used) → 04 Payment |
| `/book/confirmation/:reference` | 05 Confirmation (re-checks payment status until settled) |
| `/book/track` | Look up a booking by reference + email |

Options, floor-plan rules and prices come from the booking API (`../backend`); none are hardcoded in
components. Yogadhan links open a pre-filled enquiry on `/contact?topic=…`.

General consultations (Phase 6): `/general-consultation` lists the live catalogue; each service opens
`/general-consultation/:category/:service` (details + CRM-configured questions → optional document → review and pay, or
submit for a quote). Quote links land on `/book/quote/:reference?t=…`. Code: `src/pages/GeneralBooking.tsx`,
`QuotePage.tsx`, `src/lib/booking/checkout.tsx`, `src/components/booking/FormParts.tsx`.

- Code: `src/pages/BookConsultation.tsx`, `BookingConfirmation.tsx`, `TrackBooking.tsx`,
  `src/components/booking/*`, `src/lib/booking/*` (API client, validation, Razorpay loader, UTM attribution),
  `src/data/booking.ts` (route map only).
- Dev: run the API on :8787 (`cd ../backend && npm run dev`); Vite proxies `/api`.
- Production: set `VITE_API_BASE_URL` (see `.env.example`) or serve the API under `/api` on the same origin.
- UTM/referrer/landing page are captured on first load (`captureAttribution` in `main.tsx`) and stored with each booking.

The contact form validates, then opens the visitor's email app with the message addressed to
contact@vaastava.com. To post to a backend instead, replace `onSubmit` in `src/pages/Contact.tsx`.

## Needs the owner's input

- **Testimonials** — none were verifiable on the old site. `src/data/testimonials.ts` holds clearly
  labelled sample placeholders; replace with real, consented quotes and set `sample: false`.
- **Career consultation price** — published as "On request", so it is quoted per customer. To give it a fixed fee, set
  it to *Fixed price* in CRM → Services and set the price in CRM → Pricing.
- **Consultation fees** — set per option in the database (`cd ../backend && npm run pricing -- list`). Unpriced options show "Price not published" and cannot be paid online.
- **Factory options** — not finalised; the Factory category shows a contact placeholder until rows are added.
- **Yogadhan** — described only as the free Saturday advice session (30 min), as on the old site.

## Deployment

Single-page app: configure the host to serve `index.html` for unknown paths (Netlify
`/* /index.html 200`, Vercel rewrites, Nginx `try_files $uri /index.html`).

## Image credits

Architectural photography from Unsplash (Unsplash License); portraits of Ravi Kushal Garagandor from
vaastava.com. Source pages are listed in `src/data/images.json` (`credit`).
