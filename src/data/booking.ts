/**
 * Booking routes inside this app. Consultation options, floor-plan rules and prices are NOT defined
 * here — they come from the backend catalogue (consultation_services / consultation_pricing).
 * This file only maps site sections to booking category slugs.
 */
export type BookingCategorySlug = "home" | "office-commercial" | "factory" | "low-income";

export const bookingCategories: { slug: BookingCategorySlug; title: string; note: string }[] = [
  { slug: "home", title: "Home", note: "Houses, flats, plots, new construction and renovation" },
  { slug: "office-commercial", title: "Office / Commercial", note: "Offices, shops, schools, colleges, hospitals" },
  { slug: "factory", title: "Factory", note: "Industrial units, warehouses and production sites" },
  { slug: "low-income", title: "Low-income families", note: "Concessional Vastu for eligible families" },
];

/** /book/home, optionally preselecting an option: bookPath("low-income", "advice") */
export const bookPath = (slug: BookingCategorySlug | (string & {}), serviceCode?: string) =>
  `/book/${slug}${serviceCode ? `?service=${encodeURIComponent(serviceCode)}` : ""}`;

/** Service pages (/consultation/:slug) → booking category. */
export const serviceToCategory: Record<"residential" | "office" | "commercial" | "factory", BookingCategorySlug> = {
  residential: "home",
  office: "office-commercial",
  commercial: "office-commercial",
  factory: "factory",
};

/** General consultation booking form: /general-consultation/life-guidance/career */
export const generalBookPath = (categorySlug: string, serviceCode: string) =>
  `/general-consultation/${encodeURIComponent(categorySlug)}/${encodeURIComponent(serviceCode)}`;

/** Duration as published ("30 min", "60 min"). */
export const durationLabel = (minutes: number) => `${minutes} min`;

/** Enquiries that are not part of the paid booking flow (Yogadhan) go to the contact form. */
export const enquiryPath = (topic: string) => `/contact?topic=${encodeURIComponent(topic)}`;

export const isBookingCategory = (s: string | undefined): s is BookingCategorySlug =>
  bookingCategories.some((c) => c.slug === s);

/** Categories can be added in the CRM, so any well-formed slug is accepted and checked against the live catalogue. */
export const isCategorySlug = (s: string | undefined): s is string => !!s && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && s.length <= 60;
