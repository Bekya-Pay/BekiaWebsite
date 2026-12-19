import AppDownload from "@/components/sections/AppDownload";
import Clients from "@/components/sections/Clients";
import Coverage from "@/components/sections/Coverage";
import Collected from "@/components/sections/Collected";
import Hero from "@/components/sections/Hero";
import HomeAbout from "@/components/sections/HomeAbout";
import HomeFaq from "@/components/sections/HomeFaq";
import HomeImpact from "@/components/sections/HomeImpact";
import HomeServices from "@/components/sections/HomeServices";
import HomeTeam from "@/components/sections/HomeTeam";
import LogoMarquee from "@/components/sections/LogoMarquee";
import NewsBar from "@/components/sections/NewsBar";
import News from "@/components/sections/News";
import Packages from "@/components/sections/Packages";
import StatsBand from "@/components/sections/StatsBand";
import Testimonials from "@/components/sections/Testimonials";
import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    alternates: { canonical: `/${locale}/`, languages: { ar: "/ar/", en: "/en/", "x-default": "/ar/" } },
    openGraph: { url: `/${locale}/` },
  };
}

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const ar = locale === "ar";
  return (
    <>
      <Hero locale={locale} />
      <NewsBar locale={locale} />
      <StatsBand locale={locale} />
      <Clients locale={locale} />
      <HomeAbout locale={locale} />
      <HomeServices locale={locale} />
      <Coverage locale={locale} />
      <Packages locale={locale} />
      <Collected locale={locale} />
      <Testimonials locale={locale} />
      <HomeImpact locale={locale} />
      <HomeTeam locale={locale} />
      <LogoMarquee
        locale={locale}
       
        eyebrow={ar ? "شركاؤنا والمستثمرون" : "Partners & investors"}
        title={ar ? "شركاء في رحلة الاستدامة" : "Partners in sustainability"}
      />
      <News locale={locale} />
      <HomeFaq locale={locale} />
      <AppDownload locale={locale} />
    </>
  );
}
