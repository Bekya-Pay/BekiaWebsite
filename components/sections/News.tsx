"use client";

import Link from "next/link";
import SectionHeader from "@/components/ui/SectionHeader";
import { getNews, pick } from "@/lib/api";
import { type Locale } from "@/lib/i18n";
import { useRemote } from "@/lib/useRemote";

/** The three newest news posts, featured ones first. Left out when the API has none or fails. */
export default function News({ locale, index }: { locale: Locale; index?: number }) {
  const ar = locale === "ar";
  const { items } = useRemote(getNews);
  if (items && !items.length) return null;

  // The API sorts by date only; lift featured posts to the front (sort is stable, so dates stay in order).
  const shown = items && [...items].sort((a, b) => Number(b.is_featured) - Number(a.is_featured)).slice(0, 3);

  const date = new Intl.DateTimeFormat(ar ? "ar-EG" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <section id="news" className="scroll-mt-20 py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeader index={index} eyebrow={ar ? "الأخبار" : "News"} title={ar ? "آخر أخبار بيكيا باي" : "Latest from Bekya Pay"} />

        <div className="grid gap-6 md:grid-cols-3">
          {items === null &&
            Array.from({ length: 3 }, (_, i) => <div key={i} className="h-96 animate-pulse rounded-3xl bg-line" />)}

          {shown?.map((x) => (
            <article key={x.id} className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-bg transition hover:-translate-y-1 hover:shadow-[0_20px_40px_-24px_rgb(0_0_0/0.25)]">
              <div className="aspect-video overflow-hidden bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element -- remote image from the API */}
                <img src={x.image} alt="" loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <div className="flex flex-1 flex-col p-6 md:p-8">
                <time dateTime={x.published_at} className="text-sm text-muted">
                  {date.format(new Date(x.published_at))}
                </time>
                <h3 className="mt-3 text-xl leading-snug">
                  {/* Stretched link: the whole card opens the post. */}
                  <Link href={`/${locale}/news/?id=${x.id}`} className="after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-accent">
                    {pick(x, "title", locale)}
                  </Link>
                </h3>
                {pick(x, "excerpt", locale) && (
                  <p className="mt-3 line-clamp-3 leading-relaxed text-muted">{pick(x, "excerpt", locale)}</p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
