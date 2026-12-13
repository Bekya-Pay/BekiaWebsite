"use client";

import { useSearchParams } from "next/navigation";
import NewsArchive from "@/components/sections/NewsArchive";
import NewsDetail from "@/components/sections/NewsDetail";
import { type Locale } from "@/lib/i18n";

/**
 * `/news/` is both pages: the archive of every post, and one post when `?id=` names it. A static
 * export has no dynamic routes, so the id can only travel in the query — which is also why
 * switching language has to carry the query over (see LangSwitch).
 */
export default function NewsRoute({ locale }: { locale: Locale }) {
  const raw = useSearchParams().get("id");
  const id = Number(raw);

  if (raw === null || raw === "" || !Number.isInteger(id) || id <= 0) return <NewsArchive locale={locale} />;
  return <NewsDetail locale={locale} id={id} />;
}
