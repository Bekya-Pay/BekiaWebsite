"use client";

import Link from "next/link";
import { getNews, pick, type News } from "@/lib/api";
import { type Locale } from "@/lib/i18n";
import { useRemote } from "@/lib/useRemote";

/** Slim announcement strip under the hero. One featured item stays still; several scroll and pause on hover. */
export default function NewsBar({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const { items } = useRemote(getNews, { eager: true });
  const featured = items?.filter((x) => x.is_featured) ?? [];
  if (!featured.length) return null;

  const badge = (
    <span className="shrink-0 rounded-full bg-accent-ink px-2.5 py-0.5 text-xs font-semibold text-accent">
      {ar ? "جديد" : "New"}
    </span>
  );

  const link = (item: News, cls: string, hidden = false) => (
    <Link
      href={`/${locale}/news/?id=${item.id}`}
      tabIndex={hidden ? -1 : undefined}
      className={`${cls} underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none`}
    >
      {pick(item, "title", locale)}
    </Link>
  );

  return (
    <aside aria-label={ar ? "آخر الأخبار" : "Latest news"} className="overflow-hidden bg-accent text-accent-ink">
      {featured.length === 1 ? (
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-4 py-3 text-sm font-medium md:px-8">
          {badge}
          {link(featured[0], "truncate")}
        </div>
      ) : (
        <div
          className={`flex w-max py-3 text-sm font-medium hover:[animation-play-state:paused] focus-within:[animation-play-state:paused] ${ar ? "animate-marquee-rtl-slow" : "animate-marquee-slow"}`}
        >
          {[0, 1].map((half) => (
            <ul key={half} aria-hidden={half === 1} className="flex shrink-0 items-center">
              {/* Repeated so one half is always wider than the screen. */}
              {[0, 1, 2].flatMap((r) =>
                featured.map((item) => (
                  <li key={`${r}-${item.id}`} className="flex items-center gap-3 pe-12">
                    {badge}
                    {link(item, "whitespace-nowrap", half === 1)}
                  </li>
                )),
              )}
            </ul>
          ))}
        </div>
      )}
    </aside>
  );
}
