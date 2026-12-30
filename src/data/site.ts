/** Verified business details — sourced from vaastava.com (contact page, footer, header). */
export const site = {
  name: "Vaastava",
  tagline: "The science of space. The art of harmony.",
  legacyTagline: "redefine your life…",
  consultant: "Ravi Kushal Garagandor",
  phone: "+91 9036047399",
  phoneHref: "tel:+919036047399",
  email: "contact@vaastava.com",
  address: ["#718/1, Ground Floor, 2nd Cross,", "Thyagaraja Road, K R Mohalla,", "Mysuru"],
  addressLine: "#718/1, Ground Floor, 2nd Cross, Thyagaraja Road, K R Mohalla, Mysuru",
  coords: { lat: 12.3008181, lng: 76.6492702, label: "12.30° N · 76.65° E" },
  mapsUrl:
    "https://www.google.com/maps/search/%23718%2F1,+Ground+Floor,+2nd+Cross,+Thyagaraja+Road,+K+R+Mohalla,+Mysuru/@12.3008181,76.6492702,17z",
  mapsEmbed:
    "https://maps.google.com/maps?q=%23718%2F1%2C%20Ground%20Floor%2C%202nd%20Cross%2C%20Thyagaraja%20Road%2C%20K%20R%20Mohalla%2C%20Mysuru&t=m&z=15&output=embed&iwloc=near",
  social: [
    { label: "Instagram", href: "https://www.instagram.com/vaas_tava/" },
    { label: "YouTube", href: "https://youtube.com/@Vaastava14" },
    { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61555846118761" },
    { label: "Telegram", href: "https://t.me/Vaastava1" },
    { label: "X / Twitter", href: "https://twitter.com/Vaastava_vastu" },
  ],
} as const;

export type NavItem = { label: string; to: string; children?: { label: string; to: string; note: string }[] };

export const nav: NavItem[] = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  {
    label: "Consultation",
    to: "/consultation/residential",
    children: [
      { label: "Residential", to: "/consultation/residential", note: "Houses & apartments" },
      { label: "Office", to: "/consultation/office", note: "Workplaces & studios" },
      { label: "Commercial", to: "/consultation/commercial", note: "Shops & showrooms" },
      { label: "Factory", to: "/consultation/factory", note: "Industrial units" },
    ],
  },
  { label: "Yogadhan", to: "/yogadhan" },
  { label: "General Consultation", to: "/general-consultation" },
  { label: "Price List", to: "/price-list" },
  { label: "Insights", to: "/insights" },
  { label: "Contact", to: "/contact" },
];
