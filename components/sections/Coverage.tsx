"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";
import { Pin } from "@/components/ui/icons";
import { coverage } from "@/lib/content";
import { cityPins, gizaDesert, governorates, mapViewBox } from "@/lib/egypt-map";
import { type Locale, type L, t } from "@/lib/i18n";

const active = new Set(coverage.areas.map((a) => a.gov));
/** The served areas inside a governorate, where they're named after a city rather than the governorate itself. */
const citiesIn = (gov: string, en: string) => coverage.areas.filter((a) => a.gov === gov && a.name.en !== en);
/** Everything the search box can match: the areas we serve, then the governorates we don't name directly. */
const places: { key: string; gov: string; name: L; live: boolean }[] = [
  ...coverage.areas.map((a, i) => ({ key: `area-${i}`, gov: a.gov, name: a.name, live: true })),
  ...governorates
    .filter((g) => !coverage.areas.some((a) => a.name.en === g.en))
    .map((g) => ({ key: g.id, gov: g.id, name: { ar: g.ar, en: g.en }, live: active.has(g.id) })),
];
// Crop of the Nile Delta and Suez Canal, in map units.
const DELTA_BOX = "355 0 300 190";
const inDelta = (g: { cx: number; cy: number }) => g.cx > 355 && g.cx < 655 && g.cy < 190;

export default function Coverage({ locale, index }: { locale: Locale; index?: number }) {
  const ar = locale === "ar";
  const [hover, setHover] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const hovered = governorates.find((g) => g.id === hover);
  const needle = q.trim().toLowerCase();
  const matches = needle ? places.filter((p) => p.name.ar.includes(needle) || p.name.en.toLowerCase().includes(needle)).slice(0, 4) : [];

  return (
    <section id="coverage" className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-24">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <SectionHeader index={index} eyebrow={ar ? "تغطيتنا" : "Coverage"} title={ar ? "إحنا فين؟" : "Where are we?"} />
          <Reveal>
            <p className="-mt-6 text-base text-muted md:-mt-10">{t(coverage.note, locale)}</p>
            <label className="mt-8 block">
              <span className="mb-2 block font-semibold">{ar ? "منطقتك معانا؟" : "Is your area covered?"}</span>
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={ar ? "اكتب اسم منطقتك" : "Type your area"}
                className="w-full rounded-full border border-line bg-surface px-5 py-3 outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30"
              />
            </label>
            {matches.length > 0 && (
              <ul className="mt-3 grid gap-2" aria-live="polite">
                {matches.map((p) => (
                  <li key={p.key}>
                    <button
                      type="button"
                      onMouseEnter={() => setHover(p.gov)}
                      onMouseLeave={() => setHover(null)}
                      onFocus={() => setHover(p.gov)}
                      onBlur={() => setHover(null)}
                      className="flex w-full items-center justify-between rounded-2xl border border-line bg-surface px-4 py-3 text-start"
                    >
                      <span className="font-medium">{t(p.name, locale)}</span>
                      <span className={`text-sm font-semibold ${p.live ? "text-ink" : "text-muted"}`}>
                        {p.live ? (ar ? "متاح الآن" : "Live now") : ar ? "قريبًا" : "Coming soon"}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {q.trim() && !matches.length && (
              <p className="mt-3 text-muted" aria-live="polite">{ar ? "مفيش منطقة بالاسم ده." : "No area with that name."}</p>
            )}
            <ul className="mt-6 flex flex-wrap gap-3">
              {coverage.areas.map((a) => (
                <li key={`${a.gov}-${a.name.en}`}>
                  <button
                    type="button"
                    onMouseEnter={() => setHover(a.gov)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(a.gov)}
                    onBlur={() => setHover(null)}
                    className="flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 font-medium transition hover:border-accent hover:bg-accent hover:text-accent-ink"
                  >
                    <Pin width={16} height={16} />
                    {t(a.name, locale)}
                  </button>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal className="relative mx-auto w-full max-w-[600px]">
          <MapView box={mapViewBox} hover={hover} setHover={setHover} tip={!!hovered && !inDelta(hovered)} locale={locale} label={ar ? "خريطة مصر" : "Map of Egypt"} />
          {/* Zoomed Delta inset, over the empty Western Desert. */}
          <div className={`mt-4 w-full rounded-2xl border border-line bg-surface/95 p-2 shadow-lg backdrop-blur md:absolute md:bottom-0 md:start-0 md:mt-0 md:w-[58%] md:transition-opacity md:duration-200 ${hovered && inDelta(hovered) ? "md:opacity-100" : "md:pointer-events-none md:opacity-0"}`}>
            <p className="px-2 pt-1 text-xs font-medium text-muted">{ar ? "الدلتا والقناة" : "Delta & Canal"}</p>
            <MapView box={DELTA_BOX} zoom={3.6} hover={hover} setHover={setHover} tip={!!hovered && inDelta(hovered)} locale={locale} label={ar ? "خريطة الدلتا" : "Delta map"} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function MapView({
  box,
  zoom = 1,
  hover,
  setHover,
  tip,
  locale,
  label,
}: {
  box: string;
  zoom?: number;
  hover: string | null;
  setHover: (id: string | null) => void;
  tip: boolean;
  locale: Locale;
  label: string;
}) {
  const ar = locale === "ar";
  const reduce = useReducedMotion();
  const [x0, y0, w, h] = box.split(" ").map(Number);
  const hovered = governorates.find((g) => g.id === hover);
  const hoveredCities = hovered ? citiesIn(hovered.id, hovered.en) : [];
  return (
    <div className="relative">
      <svg viewBox={box} className={`h-auto w-full ${zoom > 1 ? "overflow-hidden" : "overflow-visible"}`} role="img" aria-label={label}>
        <path d={gizaDesert} className="fill-line stroke-bg" strokeWidth={1.5 / zoom} pointerEvents="none" />
        {governorates.map((g) => {
          const on = active.has(g.id);
          return (
            <motion.path
              key={g.id}
              d={g.d}
              onMouseEnter={() => setHover(g.id)}
              onMouseLeave={() => setHover(null)}
              onClick={() => setHover(hover === g.id ? null : g.id)}
              className={`cursor-pointer stroke-bg transition-colors ${on ? "fill-accent" : "fill-line hover:fill-muted/40"}`}
              strokeWidth={1.5 / zoom}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
              animate={reduce ? undefined : { scale: hover === g.id ? 1.08 : 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            />
          );
        })}
        {/* Repaint the hovered shape on top so its lift isn't hidden by neighbours. */}
        {hovered && (
          <motion.path
            key={`top-${hovered.id}`}
            d={hovered.d}
            pointerEvents="none"
            className={`stroke-ink ${active.has(hovered.id) ? "fill-accent" : "fill-muted/50"}`}
            strokeWidth={2 / zoom}
            style={{ transformBox: "fill-box", transformOrigin: "center", filter: "drop-shadow(0 6px 10px rgb(0 0 0 / 0.25))" }}
            initial={{ scale: 1 }}
            animate={{ scale: reduce ? 1 : 1.08 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          />
        )}
        {coverage.areas.map((a) => {
          const g = governorates.find((x) => x.id === a.gov);
          if (!g) return null;
          const p = (a.pin && cityPins[a.pin]) || { x: g.cx, y: g.cy };
          return (
            <g key={`${a.gov}-${a.name.en}`} pointerEvents="none">
              {!reduce && (
                <motion.circle
                  cx={p.x}
                  cy={p.y}
                  r={6 / zoom}
                  className="fill-ink/40"
                  animate={{ r: [6 / zoom, 18 / zoom], opacity: [0.6, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                />
              )}
              <circle cx={p.x} cy={p.y} r={6 / zoom} className="fill-ink stroke-accent" strokeWidth={2 / zoom} />
            </g>
          );
        })}
      </svg>

      <AnimatePresence>
        {tip && hovered && (
          <motion.div
            key={hovered.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+14px)] whitespace-nowrap rounded-xl bg-dark px-4 py-2 text-sm leading-relaxed text-white shadow-lg"
            style={{ left: `${((hovered.cx - x0) / w) * 100}%`, top: `${((hovered.cy - y0) / h) * 100}%` }}
          >
            <span className="inline-block px-1 font-semibold">{ar ? hovered.ar : hovered.en}</span>
            <span className={`ms-2 ${active.has(hovered.id) ? "text-accent" : "text-white/60"}`}>
              {active.has(hovered.id) ? (ar ? "متاح الآن" : "Live now") : ar ? "قريبًا" : "Coming soon"}
            </span>
            {hoveredCities.length > 0 && (
              <span className="mt-0.5 block text-xs text-white/70">{hoveredCities.map((c) => t(c.name, locale)).join(ar ? "، " : ", ")}</span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
