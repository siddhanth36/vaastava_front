import type { ImageKey } from "../lib/images";
import { bookPath } from "./booking";

/** Consultation services — content condensed from vaastava.com/home-advice, /office and /factory. */
export type Service = {
  slug: "residential" | "office" | "commercial" | "factory";
  index: string;
  title: string;
  short: string;
  image: ImageKey;
  heroImage: ImageKey;
  /** In-app booking route for this space. */
  bookingTo: string;
  bookingLabel: string;
  intro: string;
  focus: string[];
  auditFactors: string[];
  audit: { name: string; items: string }[];
  process: string[];
  charges?: { name: string; level?: string; rate: string; note: string }[];
  chargesNote?: string;
};

const externalFactors = [
  "External factors",
  "Setback activities",
  "Cut and extended parts",
  "Activities in the wrong directions",
  "Décor objects in the wrong places",
  "Anti-prakriti factors of the building",
  "Divine and demonic influences",
  "Astro Vastu check",
];

const officeAudit = [
  { name: "Activity", items: "Your seating, sales, marketing, accounts and other functions." },
  { name: "Utility", items: "Safe, computers, servers, account files, generator, inverter, air-conditioning." },
  { name: "Interior", items: "Flower vases, plants, paintings, sculptures, idols, carpets." },
];

const officeProcess = [
  "A surveyor prepares a to-scale plan of your workplace, marking the direction and location of every activity, utility and décor item.",
  "Vastu experts run several types of audit on the surveyed plan.",
  "The concerns you are facing are discussed and confirmed with you, and measures are taken level by level.",
  "Entrance, toilets, sewage, directional strength and road hits are addressed, and the five elements balanced.",
  "Activities and utilities are relocated or rectified using Vastu techniques.",
  "Décor items are relocated or rectified.",
  "The workplace is studied alongside the planets in your horoscope (Astro Vastu).",
  "Remedies are applied on the basis of marma points, with an intuitive Devta diagnosis.",
];

export const services: Service[] = [
  {
    slug: "residential",
    index: "01",
    title: "Residential",
    short: "A room-by-room audit of activity, utility and interior placement, read against a scale plan of your home.",
    image: "veranda",
    heroImage: "living-view",
    bookingTo: bookPath("home"),
    bookingLabel: "Book a home consultation",
    intro:
      "Vastu for the home begins with a dosha audit — an expert visit to observe, measure and analyse how your house is laid out and how it is lived in.",
    focus: ["Wisdom & clarity", "Confidence", "Health", "Relationships", "Money flow", "Opportunities"],
    auditFactors: externalFactors,
    audit: [
      { name: "Activity", items: "Drawing room, pooja room, bedroom, kitchen, dining, study, toilet, store." },
      { name: "Utility", items: "Safe, TV, computer, heater, generator, inverter, gas stove, refrigerator, washing machine, AC." },
      { name: "Interior", items: "Flower vases, plants, wall art, paintings, sculptures, idols, lights, carpets, rugs." },
    ],
    process: [
      "A qualified surveyor measures your home, records the location of every activity, utility and décor item, and prepares a scale plan.",
      "The Vastu expert runs twelve kinds of audit on the surveyed plan, including activity, utility and interior décor audits.",
      "After discussing the issues you are facing, solutions are implemented level by level.",
      "The five elements are balanced; entrance, toilets, sewage, directional strength and road impact are addressed.",
      "Activities are relocated and utilities rectified through Vastu principles.",
      "Interior décor items are moved or adjusted.",
      "The home is studied alongside the planets in your horoscope (Astro Vastu).",
      "Remedies are applied on the basis of marma points.",
    ],
    charges: [
      { name: "Dosha Report", rate: "₹11 / sq ft", note: "Created from your scale plan, horoscope and prakriti." },
      { name: "Vastu Execution", level: "Level 1", rate: "₹23 / sq ft", note: "Element balancing, including toilets." },
      { name: "Vastu Execution", level: "Level 2", rate: "₹32 / sq ft", note: "Includes Level 1." },
      { name: "Vastu Execution", level: "Level 3", rate: "₹41 / sq ft", note: "Astro Vastu. Includes Levels 1 & 2." },
      { name: "Vastu Execution", level: "Level 4", rate: "₹72 / sq ft", note: "Astro Vastu. Includes Levels 1, 2 & 3." },
    ],
    chargesNote: "Minimum 2,000 sq ft chargeable.",
  },
  {
    slug: "office",
    index: "02",
    title: "Office",
    short: "Entrance, seating, accounts and décor placement — studied for the way your team actually works.",
    image: "office-loft",
    heroImage: "office-loft",
    bookingTo: bookPath("office-commercial"),
    bookingLabel: "Book an office consultation",
    intro:
      "An office consultation examines how the layout of your workplace relates to sales, cash flow, customer relationships and decision-making.",
    focus: ["Sales", "Cash flow", "Customer relationships", "Decisions", "Growth", "Opportunities"],
    auditFactors: externalFactors,
    audit: officeAudit,
    process: officeProcess,
    chargesNote: "Office consultation charges are quoted once the size and type of the premises are known.",
  },
  {
    slug: "commercial",
    index: "03",
    title: "Commercial",
    short: "Shops, showrooms and commercial premises, assessed with the same audit used for offices.",
    image: "commercial",
    heroImage: "commercial",
    bookingTo: bookPath("office-commercial"),
    bookingLabel: "Book a commercial consultation",
    intro:
      "Commercial premises — shops, showrooms and mixed-use buildings — are assessed through the office and commercial consultation, with attention to entrance, circulation and the placement of cash and stock.",
    focus: ["Footfall & entrance", "Cash counter", "Stock placement", "Customer relationships", "Cash flow", "Growth"],
    auditFactors: externalFactors,
    audit: officeAudit,
    process: officeProcess,
    chargesNote: "Commercial consultation charges are quoted once the size and type of the premises are known.",
  },
  {
    slug: "factory",
    index: "04",
    title: "Factory",
    short: "Seating plan, raw material, machine layout and production flow — read through Vastu's five elements.",
    image: "factory-exterior",
    heroImage: "warehouse",
    bookingTo: bookPath("factory"),
    bookingLabel: "Book a factory consultation",
    intro:
      "A factory consultation looks at how the site, machinery and departments are placed, and how that relates to production, quality, orders, cash flow, banking support and day-to-day operations.",
    focus: ["Production & quality", "Sales & orders", "Cash flow", "Banking support", "Labour & safety", "Departmental issues"],
    auditFactors: externalFactors,
    audit: [
      { name: "Activity", items: "Seating plan, raw material, production process, machine layout, quality check, sales, accounts, legal, IT, purchase, maintenance, HR & admin." },
      { name: "Utility", items: "Packaging material, cooling tower, chimney, boiler, heater, generator, inverter, borewell, rainwater harvesting, recycling unit." },
      { name: "Interior", items: "Flower vases, plants, wall art, decals, paintings, sculptures, idols, lights and décor items." },
    ],
    process: [
      "A surveyor prepares a to-scale plan of the factory and machines, marking every activity, utility and décor item.",
      "Seven types of audit are run on the surveyed plan by Vastu experts.",
      "The concerns you are facing are discussed and confirmed, then measures are taken level by level.",
      "Seating plan, raw materials, machinery and production process are treated according to the five elements.",
      "Activities and utility objects are relocated using Vastu techniques.",
      "Interior décor items are relocated using MahaVastu techniques.",
      "The factory is studied alongside the planets in your horoscope (Astro Vastu).",
      "Remedies are applied on the basis of marma points, with an assessment of Devta energies.",
    ],
    chargesNote: "Factory consultation charges are quoted once the size of the site is known.",
  },
];

export const getService = (slug: string | undefined) => services.find((s) => s.slug === slug);
