/**
 * Public BekiaBack endpoint for the website's staff-managed sections.
 * Called from the browser — the site is a static export, so there is no server to fetch on.
 * Items arrive already filtered to visible ones and sorted in display order.
 */

import type { Locale } from "./i18n";

/** Clients and partners (investors) share one shape. */
export type Logo = {
  id: number;
  name_ar: string | null;
  name_en: string | null;
  image: string;
};

export type CollectItem = {
  id: number;
  name_ar: string | null;
  name_en: string | null;
  image: string;
  /** `scrap` = furniture, devices and other large items. */
  kind: "waste" | "scrap";
};

export type Feedback = {
  id: number;
  customer_name: string;
  feedback_ar: string | null;
  feedback_en: string | null;
  /** null = show no stars at all. */
  rating: number | null;
  image: string | null;
};

export type News = {
  id: number;
  title_ar: string | null;
  title_en: string | null;
  excerpt_ar: string | null;
  excerpt_en: string | null;
  /** Full text for the detail page. */
  description_ar?: string | null;
  description_en?: string | null;
  image: string;
  /** Extra photos for the detail page's gallery, after `image`. */
  images?: string[];
  /** YYYY-MM-DD */
  published_at: string;
  /** Featured news is also announced in the slim bar under the hero. */
  is_featured: boolean;
};

export type WebsiteContent = {
  clients: Logo[];
  partners: Logo[];
  collect: CollectItem[];
  feedback: Feedback[];
  news: News[];
};

/**
 * Either half of an `_ar`/`_en` pair can be null; show the current language and fall back to the other.
 * pick(client, "name", "ar")
 */
export function pick<F extends string>(item: { [K in `${F}_${Locale}`]?: string | null }, field: F, locale: Locale): string {
  const other: Locale = locale === "ar" ? "en" : "ar";
  return item[`${field}_${locale}`] ?? item[`${field}_${other}`] ?? "";
}

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

async function loadContent(): Promise<WebsiteContent> {
  if (!API_URL) throw new Error("NEXT_PUBLIC_API_URL is not set");
  const res = await fetch(`${API_URL}/website/content`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`/website/content responded ${res.status}`);
  const body = await res.json();
  return {
    clients: body?.clients ?? [],
    partners: body?.partners ?? [],
    collect: body?.collect ?? [],
    feedback: body?.feedback ?? [],
    news: body?.news ?? [],
  };
}

// Every section reads the same response; share one request per page load and retry after a failure.
let content: Promise<WebsiteContent> | undefined;
const getContent = () => (content ??= loadContent().catch((e) => ((content = undefined), Promise.reject(e))));

export const getClients = () => getContent().then((c) => c.clients);
export const getPartners = () => getContent().then((c) => c.partners);
export const getCollect = () =>
  process.env.NEXT_PUBLIC_MOCK_COLLECT === "1" ? Promise.resolve(mockCollect) : getContent().then((c) => c.collect);

/** Dev preview only: set NEXT_PUBLIC_MOCK_COLLECT=1 to see the collected-items section without the API. */
const emoji = (e: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><text x="32" y="50" font-size="46" text-anchor="middle">${e}</text></svg>`)}`;
const mockCollect: CollectItem[] = [
  ["🧴", "بلاستيك", "Plastic", "waste"],
  ["📰", "ورق", "Paper", "waste"],
  ["📦", "كرتون", "Cardboard", "waste"],
  ["🥫", "علب معدنية", "Metal cans", "waste"],
  ["🍾", "زجاج", "Glass", "waste"],
  ["🔩", "حديد", "Iron", "waste"],
  ["🥤", "ألومنيوم", "Aluminium", "waste"],
  ["🍼", "علب لبن الأطفال", "Baby milk tins", "waste"],
  ["🛋️", "أثاث", "Furniture", "scrap"],
  ["📺", "تلفزيون", "Television", "scrap"],
  ["🧊", "ثلاجة", "Fridge", "scrap"],
  ["🧺", "غسالة", "Washing machine", "scrap"],
  ["💻", "كمبيوتر", "Computer", "scrap"],
  ["🚲", "عجلة", "Bicycle", "scrap"],
].map(([e, ar, en, kind], i) => ({ id: -i - 1, name_ar: ar, name_en: en, image: emoji(e), kind: kind as CollectItem["kind"] }));
export const getFeedback = () =>
  process.env.NEXT_PUBLIC_MOCK_FEEDBACK === "1" ? Promise.resolve(mockFeedback) : getContent().then((c) => c.feedback);

/** Dev preview only: set NEXT_PUBLIC_MOCK_FEEDBACK=1 to see the testimonial cards without the API. */
const mockFeedback: Feedback[] = [
  {
    id: -1,
    customer_name: "Mona Hassan",
    feedback_ar: "الجمع بيجي في معاد والمندوب محترم، والفلوس بتوصل على المحفظة في نفس اليوم.",
    feedback_en: "Pickups arrive on time, the rep is polite, and the money reaches my wallet the same day.",
    rating: 5,
    image: null,
  },
  {
    id: -2,
    customer_name: "Ahmed Samir",
    feedback_ar: "بقيت أفرز المخلفات في البيت وأطلب زيارة من التطبيق في دقيقة. تجربة سهلة جداً.",
    feedback_en: "I sort waste at home and book a pickup in a minute. Very easy to use.",
    rating: 4,
    image: null,
  },
  {
    id: -3,
    customer_name: "Nour Academy",
    feedback_ar: "نظّمنا معاهم ورشة توعية للطلاب، والأطفال استفادوا جداً.",
    feedback_en: "We ran an awareness workshop with them and the students learned a lot.",
    rating: null,
    image: null,
  },
];
export const getNews = () =>
  process.env.NEXT_PUBLIC_MOCK_NEWS === "1" ? Promise.resolve(mockNews) : getContent().then((c) => c.news);

/** Dev preview only: set NEXT_PUBLIC_MOCK_NEWS=1 to see the news bar and news cards without the API. */
const mockNews: News[] = [
  {
    id: -1,
    title_ar: "بيكيا باي توسّع خدمة الجمع إلى مدن جديدة",
    title_en: "BekyaPay expands pickups to new cities",
    excerpt_ar: "بدأنا استقبال طلبات الجمع في مناطق جديدة هذا الشهر.",
    excerpt_en: "Pickup requests are now open in new areas this month.",
    description_ar: "بدأنا استقبال طلبات الجمع في مناطق جديدة هذا الشهر.\n\nيمكنك الآن طلب الجمع من التطبيق، وسيصلك فريقنا في الموعد المحدد.",
    description_en: "Pickup requests are now open in new areas this month.\n\nYou can book a pickup from the app and our team will arrive at the time you choose.",
    images: ["/images/Home2.webp", "/images/Events 1 old .webp"],
    image: "/images/Home1.webp",
    published_at: "2026-11-20",
    is_featured: true,
  },
  {
    id: -2,
    title_ar: "وصلنا إلى 350 طن مخلفات تم جمعها",
    title_en: "We passed 350 tons of waste collected",
    excerpt_ar: "شكراً لكل منزل وشركة شاركونا في إعادة التدوير.",
    excerpt_en: "Thank you to every home and business recycling with us.",
    image: "/images/Home2.webp",
    published_at: "2026-11-05",
    is_featured: true,
  },
  {
    id: -3,
    title_ar: "ندوة توعوية جديدة عن فصل المخلفات",
    title_en: "New awareness seminar on waste sorting",
    excerpt_ar: null,
    excerpt_en: "Join us to learn how to sort waste at home.",
    image: "/images/Events 1 old .webp",
    published_at: "2026-10-18",
    is_featured: false,
  },
];
