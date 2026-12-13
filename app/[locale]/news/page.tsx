import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import NewsRoute from "@/components/sections/NewsRoute";
import { type Locale } from "@/lib/i18n";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "/news/", locale === "ar" ? "الأخبار" : "News");
}

/** The news archive, or one post when `?id=` names it. Both are loaded in the browser. */
export default async function NewsPage({ params }: Props) {
  const { locale } = await params;
  return (
    <Suspense>
      <NewsRoute locale={locale} />
    </Suspense>
  );
}
