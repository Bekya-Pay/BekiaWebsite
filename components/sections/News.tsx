"use client";

import Button from "@/components/ui/Button";
import { Arrow } from "@/components/ui/icons";
import NewsCard from "@/components/ui/NewsCard";
import SectionHeader from "@/components/ui/SectionHeader";
import Slider from "@/components/ui/Slider";
import { getNews } from "@/lib/api";
import { type Locale } from "@/lib/i18n";
import { useRemote } from "@/lib/useRemote";

/** How many posts the home slider holds (10 when the API has that many); the rest are on /news/. */
const SHOWN = 10;

/** Horizontal slider of the newest news posts, featured ones first. Left out when the API has none or fails. */
export default function News({ locale, index }: { locale: Locale; index?: number }) {
  const ar = locale === "ar";
  const { items, ref } = useRemote(getNews);
  if (items && !items.length) return null;

  // The API sorts by date only; lift featured posts to the front (sort is stable, so dates stay in order).
  const shown = items && [...items].sort((a, b) => Number(b.is_featured) - Number(a.is_featured)).slice(0, SHOWN);

  return (
    <section ref={ref} id="news" className="scroll-mt-20 py-12 md:py-16">
      <Slider
        ar={ar}
        loading={items === null}
        header={<SectionHeader index={index} eyebrow={ar ? "الأخبار" : "News"} title={ar ? "آخر أخبار بيكيا باي" : "Latest from Bekya Pay"} />}
        action={
          <Button href={`/${locale}/news/`} variant="dark">
            {ar ? "كل الأخبار" : "All news"} <Arrow width={16} height={16} />
          </Button>
        }
      >
        {shown?.map((x) => <NewsCard key={x.id} post={x} locale={locale} />)}
      </Slider>
    </section>
  );
}
