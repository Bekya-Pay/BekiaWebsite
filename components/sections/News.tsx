"use client";

import Link from "next/link";
import NewsCard from "@/components/ui/NewsCard";
import SectionHeader from "@/components/ui/SectionHeader";
import { getNews } from "@/lib/api";
import { type Locale } from "@/lib/i18n";
import { useRemote } from "@/lib/useRemote";

/** How many posts the home page shows; the rest are on /news/. */
const SHOWN = 3;

/** The three newest news posts, featured ones first. Left out when the API has none or fails. */
export default function News({ locale, index }: { locale: Locale; index?: number }) {
  const ar = locale === "ar";
  const { items, ref } = useRemote(getNews);
  if (items && !items.length) return null;

  // The API sorts by date only; lift featured posts to the front (sort is stable, so dates stay in order).
  const shown = items && [...items].sort((a, b) => Number(b.is_featured) - Number(a.is_featured)).slice(0, SHOWN);

  return (
    <section ref={ref} id="news" className="scroll-mt-20 py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeader index={index} eyebrow={ar ? "الأخبار" : "News"} title={ar ? "آخر أخبار بيكيا باي" : "Latest from Bekya Pay"} />

        <div className="grid gap-6 md:grid-cols-3">
          {items === null &&
            Array.from({ length: SHOWN }, (_, i) => <div key={i} className="h-96 animate-pulse rounded-3xl bg-line" />)}

          {shown?.map((x) => (
            <NewsCard key={x.id} post={x} locale={locale} />
          ))}
        </div>

        {/* Only worth offering when there is more to see than the cards above. */}
        {items && items.length > SHOWN && (
          <p className="mt-10 text-center">
            <Link
              href={`/${locale}/news/`}
              className="inline-block rounded-full border border-line px-6 py-3 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {ar ? "كل الأخبار" : "All news"}
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
