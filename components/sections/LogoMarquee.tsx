"use client";

import Reveal from "@/components/ui/Reveal";
import { getPartners, pick } from "@/lib/api";
import { fallbackPartners } from "@/lib/fallback";
import { type Locale } from "@/lib/i18n";
import { asset } from "@/lib/site";
import { useRemoteOr } from "@/lib/useRemote";

/** Still strip of partner (investor) logos from the API; falls back to the legacy sponsor logos. */
export default function LogoMarquee({
  locale,
  title,
  children,
}: {
  locale: Locale;
  eyebrow?: string;
  title: string;
  /** Extra content under the strip. */
  children?: React.ReactNode;
}) {
  const { items, ref } = useRemoteOr(getPartners, fallbackPartners);

  // Staff left the section empty: leave it out.
  if (items && !items.length) return null;
  return (
    <section ref={ref} id="partners" className="relative isolate scroll-mt-20 overflow-hidden py-12 md:py-16">
      {/* Same yellow glow as the clients section, fading out top and bottom. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_85%,transparent)]">
        <div className="absolute left-1/2 top-1/2 h-[30rem] w-[min(72rem,100vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-[100px]" />
      </div>

      <Reveal className="mx-auto mb-10 max-w-7xl px-4 text-center md:mb-14 md:px-8">
        <h2 className="text-3xl leading-tight md:text-4xl">{title}</h2>
      </Reveal>

      <div className="mx-auto max-w-7xl px-4 md:px-8">
        {items === null ? (
          <div className="flex flex-wrap justify-center gap-8">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="h-20 w-44 animate-pulse rounded-lg bg-line" />
            ))}
          </div>
        ) : (
          <ul className="flex flex-wrap items-center justify-center gap-x-14 gap-y-10">
            {items.map((p) => {
              const name = pick(p, "name", locale);
              return (
                <li key={p.id} title={name || undefined}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- remote logos from the API */}
                  <img
                    src={p.image.startsWith("http") ? p.image : asset(p.image)}
                    alt={name}
                    loading="lazy"
                    className="h-20 w-auto max-w-52 object-contain opacity-80 grayscale transition hover:opacity-100 hover:grayscale-0 md:h-28 md:max-w-64"
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {children}
    </section>
  );
}
