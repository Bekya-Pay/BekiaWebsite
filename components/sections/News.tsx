"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import NewsCard from "@/components/ui/NewsCard";
import SectionHeader from "@/components/ui/SectionHeader";
import { getNews } from "@/lib/api";
import { type Locale } from "@/lib/i18n";
import { useRemote } from "@/lib/useRemote";

/** How many posts the home slider holds (10 when the API has that many); the rest are on /news/. */
const SHOWN = 10;
/** Skeleton cards shown while loading. */
const SKELETONS = 3;

/** Horizontal slider of the newest news posts, featured ones first. Left out when the API has none or fails. */
export default function News({ locale, index }: { locale: Locale; index?: number }) {
  const ar = locale === "ar";
  const { items, ref } = useRemote(getNews);
  const track = useRef<HTMLDivElement>(null);
  if (items && !items.length) return null;

  // The API sorts by date only; lift featured posts to the front (sort is stable, so dates stay in order).
  const shown = items && [...items].sort((a, b) => Number(b.is_featured) - Number(a.is_featured)).slice(0, SHOWN);

  return (
    <section ref={ref} id="news" className="scroll-mt-20 py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeader index={index} eyebrow={ar ? "الأخبار" : "News"} title={ar ? "آخر أخبار بيكيا باي" : "Latest from Bekya Pay"} />
          {shown && shown.length > 0 && (
            <div className="mb-8 flex items-center gap-3 md:mb-10">
              <SliderArrows trackRef={track} ar={ar} />
              <Link
                href={`/${locale}/news/`}
                className="inline-flex h-11 items-center rounded-full border border-line px-6 font-semibold transition hover:border-accent hover:bg-accent hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {ar ? "كل الأخبار" : "All news"}
              </Link>
            </div>
          )}
        </div>
      </div>

      <div
        ref={track}
        className={`-my-4 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${gutter}`}
      >
        {items === null &&
          Array.from({ length: SKELETONS }, (_, i) => (
            <div key={i} className={`${slide} h-96 animate-pulse rounded-3xl bg-line`} />
          ))}

        {shown?.map((x) => (
          <div key={x.id} className={`${slide} flex [&>article]:w-full`}>
            <NewsCard post={x} locale={locale} />
          </div>
        ))}
      </div>
    </section>
  );
}

/** Full-bleed track whose padding lines the first card up with the page container (max-w-7xl, px-4 / md:px-8). */
const gutter =
  "ps-[max(1rem,calc((100%_-_80rem)/2_+_1rem))] pe-[max(1rem,calc((100%_-_80rem)/2_+_1rem))] scroll-ps-[max(1rem,calc((100%_-_80rem)/2_+_1rem))] md:ps-[max(2rem,calc((100%_-_80rem)/2_+_2rem))] md:pe-[max(2rem,calc((100%_-_80rem)/2_+_2rem))] md:scroll-ps-[max(2rem,calc((100%_-_80rem)/2_+_2rem))]";

/** 1 card on phones, 2 on tablets, 3 on desktop; each snaps to the start edge. */
const slide = "shrink-0 snap-start basis-[85%] sm:basis-[calc(50%-12px)] lg:basis-[calc(33.333%-16px)]";

/** Prev / next buttons that slide the track by one card. Hidden when every card already fits. */
function SliderArrows({ trackRef, ar }: { trackRef: React.RefObject<HTMLDivElement | null>; ar: boolean }) {
  const [can, setCan] = useState({ prev: false, next: false });

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    // scrollLeft is negative in RTL, so compare its magnitude.
    const pos = Math.abs(el.scrollLeft);
    setCan({ prev: pos > 4, next: pos + el.clientWidth < el.scrollWidth - 4 });
  }, [trackRef]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [trackRef, update]);

  const canRef = useRef(can);
  canRef.current = can;
  const lastTouch = useRef(0);

  const go = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const [a, b] = [el.children[0] as HTMLElement, el.children[1] as HTMLElement | undefined];
    const step = b ? Math.abs(b.offsetLeft - a.offsetLeft) : a.offsetWidth;
    el.scrollBy({ left: dir * (ar ? -1 : 1) * step, behavior: "smooth" });
  };

  // Autoplay: advance every few seconds, loop back at the end. Paused while the visitor hovers,
  // focuses or touches the slider, while the tab is hidden, and never for reduced-motion users.
  const goRef = useRef(go);
  goRef.current = go;
  useEffect(() => {
    const el = trackRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let hovering = false;
    let focused = false;
    const on = (t: string, f: () => void) => el.addEventListener(t, f);
    on("mouseenter", () => (hovering = true));
    on("mouseleave", () => (hovering = false));
    on("focusin", () => (focused = true));
    on("focusout", () => (focused = false));
    on("touchstart", () => (lastTouch.current = Date.now()));
    on("touchend", () => (lastTouch.current = Date.now()));
    const id = setInterval(() => {
      const c = canRef.current;
      if (hovering || focused || document.hidden || Date.now() - lastTouch.current < 6000 || (!c.prev && !c.next)) return;
      if (c.next) goRef.current(1);
      else el.scrollTo({ left: 0, behavior: "smooth" });
    }, 4500);
    return () => clearInterval(id);
  }, [trackRef]);

  if (!can.prev && !can.next) return null;
  const btn =
    "grid size-11 place-items-center rounded-full border border-line transition hover:border-accent hover:bg-accent hover:text-accent-ink disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  return (
    <div className="flex gap-2">
      <button type="button" onClick={() => go(-1)} disabled={!can.prev} aria-label={ar ? "السابق" : "Previous"} className={btn}>
        <Chevron className={ar ? "rotate-180" : ""} />
      </button>
      <button type="button" onClick={() => go(1)} disabled={!can.next} aria-label={ar ? "التالي" : "Next"} className={btn}>
        <Chevron className={ar ? "" : "rotate-180"} />
      </button>
    </div>
  );
}

const Chevron = ({ className = "" }: { className?: string }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="m15 18-6-6 6-6" />
  </svg>
);
