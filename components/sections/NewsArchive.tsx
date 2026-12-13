"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import PageHero from "@/components/sections/PageHero";
import NewsCard from "@/components/ui/NewsCard";
import { getNewsPage, type NewsCard as Post } from "@/lib/api";
import { type Locale } from "@/lib/i18n";

/** Posts per request. Fewer than this come back on the last page. */
const PAGE = 9;

/**
 * Every news post, newest first, a page at a time. The home page shows only the newest three, so
 * this is where the rest live; `/news/?id=` opens one post (NewsDetail).
 */
export default function NewsArchive({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [more, setMore] = useState(true);
  // Guards against React's development double-effect asking for the first page twice.
  const started = useRef(false);

  const loadPage = useCallback(async (offset: number) => {
    setLoading(true);
    try {
      const page = await getNewsPage(PAGE, offset);
      setPosts((prev) => [...(prev ?? []), ...page]);
      setMore(page.length === PAGE);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void loadPage(0);
  }, [loadPage]);

  const hero = <PageHero eyebrow={ar ? "الأخبار" : "News"} title={ar ? "كل أخبار بيكيا باي" : "All news from Bekya Pay"} />;

  if (posts === null) {
    return (
      <>
        {hero}
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-12 md:grid-cols-3 md:px-8 md:py-16">
          {Array.from({ length: PAGE }, (_, i) => (
            <div key={i} className="h-96 animate-pulse rounded-3xl bg-line" />
          ))}
        </div>
      </>
    );
  }

  // Nothing to show: either staff published nothing, or the request failed outright.
  if (!posts.length) {
    return (
      <>
        {hero}
        <p className="mx-auto max-w-3xl px-4 py-16 text-lg md:px-8">
          {failed
            ? ar
              ? "مش قادرين نحمّل الأخبار دلوقتي، جرّب تحدّث الصفحة."
              : "We couldn't load the news right now. Please refresh the page."
            : ar
              ? "مفيش أخبار منشورة لسه."
              : "No news has been published yet."}
        </p>
      </>
    );
  }

  return (
    <>
      {hero}
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {posts.map((x) => (
            <NewsCard key={x.id} post={x} locale={locale} />
          ))}
        </div>

        {(more || failed) && (
          <p className="mt-10 text-center">
            <button
              type="button"
              onClick={() => void loadPage(posts.length)}
              disabled={loading}
              className="inline-block rounded-full border border-line px-6 py-3 font-semibold transition hover:border-accent hover:text-accent disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {loading ? (ar ? "جاري التحميل…" : "Loading…") : failed ? (ar ? "حاول مرة أخرى" : "Try again") : ar ? "أخبار أقدم" : "Older news"}
            </button>
          </p>
        )}
      </div>
    </>
  );
}
