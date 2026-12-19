import Link from "next/link";
import { pick, type NewsCard as Post } from "@/lib/api";
import { type Locale } from "@/lib/i18n";

/** Built once per language rather than once per card. */
const formatters: Partial<Record<Locale, Intl.DateTimeFormat>> = {};
const dateFor = (locale: Locale) =>
  (formatters[locale] ??= new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }));

/**
 * One news post as a card, on the home page and in the archive. The whole card is the link
 * (`after:absolute` stretches the title's anchor over it), so it needs a positioned ancestor —
 * the `relative` on the article.
 */
export default function NewsCard({ post, locale }: { post: Post; locale: Locale }) {
  const excerpt = pick(post, "excerpt", locale);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-bg transition hover:-translate-y-1 hover:shadow-[0_20px_40px_-24px_rgb(0_0_0/0.25)]">
      <div className="relative aspect-video overflow-hidden bg-surface">
        {/* Blurred copy fills the box; the sharp photo sits on top uncropped (object-contain). */}
        {/* eslint-disable-next-line @next/next/no-img-element -- remote image from the API */}
        <img src={post.image} alt="" aria-hidden loading="lazy" className="absolute inset-0 size-full scale-110 object-cover blur-2xl" />
        {/* eslint-disable-next-line @next/next/no-img-element -- remote image from the API */}
        <img src={post.image} alt="" loading="lazy" className="relative size-full object-contain transition duration-500 group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col p-6 md:p-8">
        <time dateTime={post.published_at} className="text-sm text-muted">
          {dateFor(locale).format(new Date(post.published_at))}
        </time>
        <h3 className="mt-3 text-xl leading-snug">
          <Link
            href={`/${locale}/news/?id=${post.id}`}
            className="after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-accent"
          >
            {pick(post, "title", locale)}
          </Link>
        </h3>
        {excerpt && <p className="mt-3 line-clamp-3 leading-relaxed text-muted">{excerpt}</p>}
      </div>
    </article>
  );
}
