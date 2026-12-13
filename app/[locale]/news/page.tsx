import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import NewsDetail from "@/components/sections/NewsDetail";
import { type Locale } from "@/lib/i18n";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "/news/", locale === "ar" ? "الأخبار" : "News");
}

/** One news post. The site is a static export, so the post id comes from `?id=` and is loaded in the browser. */
export default async function NewsPage({ params }: Props) {
  const { locale } = await params;
  return (
    <Suspense>
      <NewsDetail locale={locale} />
    </Suspense>
  );
}
