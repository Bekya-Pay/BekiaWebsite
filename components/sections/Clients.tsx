"use client";

import Reveal from "@/components/ui/Reveal";
import { getClients, pick, type Logo } from "@/lib/api";
import { fallbackClients } from "@/lib/fallback";
import { type Locale } from "@/lib/i18n";
import { asset } from "@/lib/site";
import { useRemoteOr } from "@/lib/useRemote";

const fade = "[mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]";

/** Two counter-scrolling rows of client logo pills, placed right under the hero. */
export default function Clients({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const { items, ref } = useRemoteOr(getClients, fallbackClients);

  // Staff left the section empty: leave it out.
  if (items && !items.length) return null;

  // Enough logos to split across both rows; otherwise both rows show everything.
  const half = items ? Math.ceil(items.length / 2) : 0;
  const rows: Logo[][] = !items
    ? []
    : items.length >= 8
      ? [items.slice(0, half), items.slice(half)]
      : [items, [...items].reverse()];

  return (
    <section ref={ref} id="clients" className="relative isolate scroll-mt-20 overflow-hidden py-8 md:py-12">
      {/* Glow fades out top and bottom so the section blends into its neighbours. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_85%,transparent)]">
        <div className="absolute left-1/2 top-[58%] h-[30rem] w-[min(72rem,100vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-[100px]" />
      </div>

      <Reveal className="mx-auto mb-10 max-w-7xl px-4 text-center md:mb-14 md:px-8">
        <p className="mb-3 text-sm font-medium tracking-wide text-muted">{ar ? "عملاؤنا" : "Clients"}</p>
        <h2 className="text-3xl leading-tight md:text-4xl">
          {items
            ? ar
              ? `أكثر من ${items.length} مؤسسة بتثق في بيكيا باي`
              : `Trusted by ${items.length}+ organizations`
            : ar
              ? "مؤسسات بتثق في بيكيا باي"
              : "Trusted by organizations"}
        </h2>
      </Reveal>

      <div className={`flex flex-col gap-4 py-3 md:gap-5 ${fade}`}>
        {items === null
          ? [0, 1].map((r) => (
              <div key={r} className="flex gap-4 px-4">
                {Array.from({ length: 8 }, (_, i) => (
                  <div key={i} className="h-20 w-44 shrink-0 animate-pulse rounded-full bg-line md:h-24" />
                ))}
              </div>
            ))
          : rows.map((row, r) => (
              <ul
                key={r}
                className={`flex w-max gap-4 hover:[animation-play-state:paused] md:gap-5 ${
                  r === 0
                    ? ar ? "animate-marquee-rtl" : "animate-marquee"
                    : `[animation-direction:reverse] ${ar ? "animate-marquee-rtl-slow" : "animate-marquee-slow"}`
                }`}
              >
                {/* Rendered twice so the -50% translate loops seamlessly. */}
                {[...row, ...row].map((p, i) => (
                  <ClientPill key={`${p.id}-${i}`} client={p} locale={locale} hidden={i >= row.length} />
                ))}
              </ul>
            ))}
      </div>
    </section>
  );
}

function ClientPill({ client, locale, hidden }: { client: Logo; locale: Locale; hidden: boolean }) {
  const name = pick(client, "name", locale);
  return (
    <li
      aria-hidden={hidden || undefined}
      title={name}
      className="group flex h-20 shrink-0 items-center rounded-full border border-line bg-surface px-8 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md md:h-24"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- remote logos from the API */}
      <img
        src={client.image.startsWith("http") ? client.image : asset(client.image)}
        alt={name}
        loading="lazy"
        className="h-12 w-auto max-w-40 object-contain md:h-14 md:max-w-48"
      />
    </li>
  );
}
