import Image from "next/image";
import Link from "next/link";
import { Facebook, Instagram, Linkedin, Mail, Pin, Whatsapp } from "@/components/ui/icons";
import { type Locale, t, ui } from "@/lib/i18n";
import { navLinks, site } from "@/lib/site";

export default function Footer({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const socials = [
    { href: site.social.facebook, label: "Facebook", Icon: Facebook },
    { href: site.social.instagram, label: "Instagram", Icon: Instagram },
    { href: site.social.linkedin, label: "LinkedIn", Icon: Linkedin },
  ];
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address.en)}`;
  const link = "text-white/70 transition hover:text-accent focus-visible:text-accent";
  const heading = "mb-5 text-lg text-accent";

  return (
    <footer id="contact" className="relative scroll-mt-20 overflow-hidden bg-dark text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-14 pt-16 md:grid-cols-12 md:px-8 md:pt-20">
        <div className="md:col-span-5">
          <Image src="/images/logo.svg" alt="BekyaPay" width={150} height={60} />
          <p className="mt-6 max-w-sm text-lg leading-relaxed text-white/70">
            {ar
              ? "نحوّل المخلفات إلى قيمة، ونبني مستقبلًا أنظف للإسكندرية ومصر."
              : "Turning waste into value and building a cleaner future for Alexandria and Egypt."}
          </p>
          <div className="mt-7 flex gap-3">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="grid size-11 place-items-center rounded-full border border-white/15 text-white/80 transition hover:border-accent hover:bg-accent hover:text-accent-ink focus-visible:border-accent"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>

        <nav className="md:col-span-3" aria-label={t(ui.nav.company, locale)}>
          <h3 className={heading}>{t(ui.nav.company, locale)}</h3>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-1">
            {navLinks.map((l) => (
              <li key={l.key}>
                <Link href={`/${locale}${l.href}`} className={link}>
                  {t(ui.nav[l.key], locale)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-4">
          <h3 className={heading}>{t(ui.contact, locale)}</h3>
          <ul className="space-y-5">
            <li>
              <a href={mapHref} target="_blank" rel="noopener noreferrer" className={`flex gap-3 ${link}`}>
                <Pin className="mt-1 shrink-0 text-accent" />
                <span className="leading-relaxed">{t(site.address, locale)}</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className={`flex items-center gap-3 ${link}`}>
                <Mail className="shrink-0 text-accent" />
                {site.email}
              </a>
            </li>
            <li>
              <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-3 ${link}`}>
                <Whatsapp className="shrink-0 text-accent" />
                <span dir="ltr">{site.phoneLabel}</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div aria-hidden className="pointer-events-none select-none text-center font-display text-[22vw] leading-[0.8] text-white/[0.04] md:text-[16rem]">
        {ar ? "بيكيا باي" : "BekyaPay"}
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-white/50 sm:flex-row md:px-8">
          <span>
            © {new Date().getFullYear()} BekyaPay LLC. {t(ui.rights, locale)}.
          </span>
          <div className="flex items-center gap-6">
            <Link href={`/${locale}/terms/`} className="transition hover:text-accent">
              {t(ui.nav.terms, locale)}
            </Link>
            <a href="#home" className="transition hover:text-accent">
              {ar ? "للأعلى ↑" : "Back to top ↑"}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
