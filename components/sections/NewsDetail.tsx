"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import PageHero from "@/components/sections/PageHero";
import { getNewsPost, pick } from "@/lib/api";
import { type Locale } from "@/lib/i18n";
import { useRemoteOne } from "@/lib/useRemote";

/**
 * Full view of one news post. The id comes from `?id=` because the site is a static export, and
 * the post is fetched on its own from `/website/news/:id` — so any post opens, not just the few
 * the home page lists, and the body and gallery are only downloaded for the post being read.
 */
export default function NewsDetail({ locale, id }: { locale: Locale; id: number }) {
  const ar = locale === "ar";
  const load = useCallback(() => getNewsPost(id), [id]);
  const { item: post, failed } = useRemoteOne(load);

  const back = (
    <Link href={`/${locale}/news/`} className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4">
      {ar ? "كل الأخبار" : "Back to news"}
    </Link>
  );

  if (!post && !failed) {
    return (
      <>
        <PageHero eyebrow={ar ? "الأخبار" : "News"} title="…" />
        <div className="mx-auto h-72 max-w-3xl animate-pulse rounded-3xl bg-line" />
      </>
    );
  }

  if (!post) {
    return (
      <>
        <PageHero eyebrow={ar ? "الأخبار" : "News"} title={ar ? "الخبر مش موجود" : "News post not found"} />
        <p className="mx-auto max-w-3xl px-4 py-16 text-lg md:px-8">
          {ar ? "ممكن يكون الخبر اتشال أو الرابط غلط. " : "It may have been removed, or the link is wrong. "}
          {back}
        </p>
      </>
    );
  }

  const date = new Intl.DateTimeFormat(ar ? "ar-EG" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(post.published_at),
  );
  const excerpt = pick(post, "excerpt", locale);
  const body = pick(post, "description", locale);
  const photos = [post.image, ...(post.images ?? [])].filter(Boolean);

  return (
    <>
      <PageHero eyebrow={date} title={pick(post, "title", locale)} body={excerpt || undefined} />
      <article className="mx-auto max-w-3xl px-4 py-12 md:px-8 md:py-16">
        <Gallery photos={photos} ar={ar} />
        {body && <div className="mt-10 whitespace-pre-line text-lg leading-loose">{body}</div>}
        <p className="mt-12">{back}</p>
      </article>
    </>
  );
}

/** Large photo with a thumbnail row to switch between them. A single photo shows no thumbnails. */
function Gallery({ photos, ar }: { photos: string[]; ar: boolean }) {
  const [i, setI] = useState(0);
  const main = photos[Math.min(i, photos.length - 1)];
  return (
    <div>
      <div className="relative aspect-video w-full overflow-hidden rounded-3xl bg-line">
        {/* Blurred copy fills the frame; the sharp photo sits on top uncropped. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- remote image from the API */}
        <img src={main} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover blur-2xl" />
        {/* eslint-disable-next-line @next/next/no-img-element -- remote image from the API */}
        <img src={main} alt="" className="relative size-full object-contain" />
      </div>
      {photos.length > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5 md:gap-4">
          {photos.map((src, n) => (
            <li key={src + n}>
              <button
                type="button"
                aria-pressed={n === i}
                aria-label={`${ar ? "صورة" : "Photo"} ${n + 1} / ${photos.length}`}
                onClick={() => setI(n)}
                className={`block aspect-square w-full overflow-hidden rounded-2xl border-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  n === i ? "border-accent" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- remote image from the API */}
                <img src={src} alt="" loading="lazy" className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
