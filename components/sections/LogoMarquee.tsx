"use client";

import SectionHeader from "@/components/ui/SectionHeader";
import { getPartners, pick } from "@/lib/api";
import { fallbackPartners } from "@/lib/fallback";
import { type Locale } from "@/lib/i18n";
import { asset } from "@/lib/site";
import { useRemoteOr } from "@/lib/useRemote";

/** Still strip of partner (investor) logos from the API; falls back to the legacy sponsor logos. */
export default function LogoMarquee({
  locale,
  eyebrow,
  title,
  children,
}: {
  locale: Locale;
  eyebrow: string;
  title: string;
  /** Extra content under the strip. */
  children?: React.ReactNode;
}) {
  const { items, ref } = useRemoteOr(getPartners, fallbackPartners);

  // Staff left the section empty: leave it out.
  if (items && !items.length) return null;
  return (
    <section ref={ref} id="partners" className="scroll-mt-20 overflow-hidden py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeader eyebrow={eyebrow} title={title} />
      </div>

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
