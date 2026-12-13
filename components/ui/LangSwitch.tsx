"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Globe } from "@/components/ui/icons";
import { type Locale, t, ui } from "@/lib/i18n";

/**
 * Switches to the other language on the same page.
 *
 * `usePathname()` leaves the query string out, and the news page carries the post id there
 * (/ar/news/?id=12) because the site is a static export with no dynamic routes. Switching the
 * language used to drop it and land on /en/news/ with no id, which renders "post not found".
 * `useSearchParams()` has to sit under a Suspense boundary for `next build` to export the page,
 * hence the split: the fallback is the same link without the query, which is right for every
 * page that has none.
 */
export default function LangSwitch({ locale }: { locale: Locale }) {
  return (
    <Suspense fallback={<SwitchLink locale={locale} query="" />}>
      <WithQuery locale={locale} />
    </Suspense>
  );
}

function WithQuery({ locale }: { locale: Locale }) {
  const query = useSearchParams().toString();
  return <SwitchLink locale={locale} query={query ? `?${query}` : ""} />;
}

function SwitchLink({ locale, query }: { locale: Locale; query: string }) {
  const pathname = usePathname();
  const other: Locale = locale === "ar" ? "en" : "ar";
  const href = pathname.replace(new RegExp(`^/${locale}`), `/${other}`) + query;

  // The root /index.html reads this to send a returning visitor to the language they last chose.
  const remember = () => {
    try {
      localStorage.setItem("lang", other);
    } catch {}
  };

  return (
    <Link
      href={href}
      onClick={remember}
      className="rounded-full border border-white/30 bg-white/15 px-4 py-2 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_4px_16px_rgb(0_0_0/0.2)] backdrop-blur-xl backdrop-saturate-150 transition hover:border-accent hover:bg-white/25 hover:text-accent"
      hrefLang={other}
      title={t(ui.language, locale)}
    >
      <Globe width={16} height={16} className="me-1.5 inline-block align-[-3px]" />
      {t(ui.langSwitch, locale)}
    </Link>
  );
}
