import type { L, ui } from "./i18n";

type NavKey = keyof typeof ui.nav;
export type HeaderChild = { key: NavKey; href: string; external?: boolean };
export type HeaderLink = { key: NavKey; id: string; children?: HeaderChild[] };

export const site = {
  name: { ar: "بيكيا باي", en: "BekyaPay" } as L,
  url: "https://bekyapay.com",
  email: "info@bekyapay.com",
  phone: "+201229427013",
  phoneLabel: "+20 103 090 9314",
  whatsapp: "https://wa.me/201030909314",
  address: {
    ar: "398 برج الفنار، ش أبو قير الرئيسي، مصطفى كامل، سيدي جابر، الإسكندرية",
    en: "398 El Fanar Tower, Abu Qir Main Street, Mostafa Kamel, Sidi Gaber, Alexandria",
  } as L,
  social: {
    facebook: "https://www.facebook.com/bekyapay/",
    instagram: "https://www.instagram.com/bekyapay",
    linkedin: "https://www.linkedin.com/company/bekyapay/",
  },
  appStore:
    "https://apps.apple.com/eg/app/bekya-pay-%D8%A8%D9%8A%D9%83%D9%8A%D8%A7-%D8%A8%D8%A7%D9%8A/id6740923291",
  playStore: "https://play.google.com/store/apps/details?id=com.donedl.bekyapay&pcampaignid=web_share",
};

/** Header items, in order. Each scrolls to the home-page section with the matching id. */
export const headerLinks: HeaderLink[] = [
  { key: "home", id: "home" },
  {
    key: "aboutUs",
    id: "about",
    children: [
      { key: "visionMission", href: "/about/" },
      { key: "whereWeAre", href: "/#coverage" },
      { key: "ourServices", href: "/#services" },
    ],
  },
  { key: "ourServices", id: "services" },
  { key: "impact", id: "impact" },
  { key: "partners", id: "partners" },
  { key: "faq", id: "faq" },
  {
    key: "contact",
    id: "contact",
    children: [
      { key: "customerService", href: site.whatsapp, external: true },
      // Our own application form since 2026-12-15, in place of the Tally form this used to open
      // { key: "jobs", href: "/careers/" },
      { key: "investors", href: `mailto:${site.email}?subject=${encodeURIComponent("Investment inquiry")}`, external: true },
    ],
  },
];

/** Footer company links. */
export const navLinks = [
  { key: "services", href: "/services/" },
  { key: "about", href: "/about/" },
  { key: "team", href: "/team/" },
  { key: "events", href: "/events/" },
  { key: "sustainability", href: "/sustainability/" },
  { key: "jobs", href: "/careers/" },
  { key: "faq", href: "/faq/" },
] as const;

/** URL-safe path for files in public/ whose names contain spaces. */
export const asset = (path: string) => encodeURI(path);
