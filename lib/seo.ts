import type { Metadata } from "next";
import type { L, Locale } from "./i18n";
import { t } from "./i18n";
import { site } from "./site";

/** Short, page-specific descriptions for search results and link previews. */
const descriptions: Record<string, L> = {
  "/about/": {
    ar: "تعرّف على رؤية ورسالة بيكيا باي وإزاي بنحوّل المخلفات إلى قيمة في مصر.",
    en: "Learn about BekyaPay's vision and mission, and how we turn waste into value in Egypt.",
  },
  "/services/": {
    ar: "خدمات بيكيا باي لجمع وإعادة تدوير المخلفات للأفراد والشركات.",
    en: "BekyaPay's waste collection and recycling services for homes and businesses.",
  },
  "/team/": {
    ar: "اتعرف على فريق بيكيا باي اللي بيبني منظومة إعادة التدوير في مصر.",
    en: "Meet the BekyaPay team building Egypt's recycling system.",
  },
  "/events/": {
    ar: "فعاليات وجوائز وشراكات بيكيا باي.",
    en: "BekyaPay events, awards and partnerships.",
  },
  "/sustainability/": {
    ar: "أثر بيكيا باي على البيئة وأهداف التنمية المستدامة.",
    en: "BekyaPay's environmental impact and sustainable development goals.",
  },
  "/faq/": {
    ar: "إجابات الأسئلة الشائعة عن بيكيا باي: إزاي تحجز زيارة وتستلم فلوسك.",
    en: "Answers to common questions about BekyaPay: booking a pickup and getting paid.",
  },
  "/news/": {
    ar: "آخر أخبار بيكيا باي.",
    en: "The latest BekyaPay news.",
  },
  "/careers/": {
    ar: "الوظائف المتاحة في بيكيا باي: قدّم طلبك وارفع سيرتك الذاتية في خطوات بسيطة.",
    en: "Jobs at BekyaPay: apply and upload your CV in a few simple steps.",
  },
  "/terms/": {
    ar: "الشروط والأحكام لاستخدام بيكيا باي.",
    en: "Terms and conditions for using BekyaPay.",
  },
};

/** Title, description, canonical and language alternates for a page at `path` (e.g. "/faq/"). */
export function pageMetadata(locale: Locale, path: string, title: string): Metadata {
  const description = descriptions[path] && t(descriptions[path], locale);
  const url = `/${locale}${path}`;
  return {
    title,
    ...(description ? { description } : {}),
    alternates: {
      canonical: url,
      languages: { ar: `/ar${path}`, en: `/en${path}`, "x-default": `/ar${path}` },
    },
    openGraph: { title, ...(description ? { description } : {}), url, siteName: t(site.name, locale), images: [`/images/Hero-${locale}.jpg`] },
    twitter: { card: "summary_large_image", title, ...(description ? { description } : {}) },
  };
}
