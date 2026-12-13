import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Cairo, Lalezar } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import { dir, isLocale, locales, t } from "@/lib/i18n";
import { hero } from "@/lib/content";
import { site } from "@/lib/site";
import "../globals.css";

// Primary (headings) and secondary (body) fonts; both cover Arabic and Latin.
const lalezar = Lalezar({ subsets: ["arabic", "latin"], weight: "400", variable: "--font-lalezar", display: "swap" });
const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo", display: "swap" });

export const dynamicParams = false;
export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const name = t(site.name, locale);
  return {
    metadataBase: new URL(site.url),
    title: { default: name, template: `%s | ${name}` },
    description: t(hero.body, locale),
    openGraph: { siteName: name, type: "website", images: [`/images/Hero-${locale}.jpg`], locale: locale === "ar" ? "ar_EG" : "en_US" },
    twitter: { card: "summary_large_image", images: [`/images/Hero-${locale}.jpg`] },
    alternates: { languages: { ar: "/ar/", en: "/en/" } },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html lang={locale} dir={dir(locale)} className={`${lalezar.variable} ${cairo.variable}`}>
      <body className="min-h-dvh">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": `${site.url}/#org`,
                name: site.name.en,
                alternateName: site.name.ar,
                url: site.url,
                logo: `${site.url}/images/logo.svg`,
                email: site.email,
                telephone: site.phone,
                address: {
                  "@type": "PostalAddress",
                  streetAddress: site.address.en,
                  addressLocality: "Alexandria",
                  addressCountry: "EG",
                },
                sameAs: Object.values(site.social),
              },
              { "@type": "WebSite", "@id": `${site.url}/#site`, url: site.url, name: site.name.en, publisher: { "@id": `${site.url}/#org` }, inLanguage: ["ar", "en"] },
            ],
          }}
        />
        <a
          href="#main"
          className="sr-only z-[100] rounded-full bg-accent px-5 py-3 font-semibold text-accent-ink focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
        >
          {locale === "ar" ? "تخطّى إلى المحتوى" : "Skip to content"}
        </a>
        <Navbar locale={locale} />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <Footer locale={locale} />
      </body>
    </html>
  );
}
