import Button from "@/components/ui/Button";
import Image from "next/image";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";
import { Arrow, Linkedin } from "@/components/ui/icons";
import { team } from "@/lib/content";
import { type Locale, t, ui } from "@/lib/i18n";
import { asset } from "@/lib/site";

/** The people behind BekyaPay: the same members as /team, in a compact row on the home page. */
export default function HomeTeam({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  return (
    <section id="team" className="scroll-mt-20 mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader eyebrow={t(ui.nav.team, locale)} title={ar ? "الفريق وراء بيكيا باي" : "The team behind BekyaPay"} />
        <Button href={`/${locale}/team/`} variant="dark" className="mb-8 md:mb-10">
          {ar ? "اتعرف على الفريق" : "Meet the team"} <Arrow width={16} height={16} />
        </Button>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 md:gap-8">
        {team.map((m, i) => (
          <Reveal key={m.img} delay={i * 0.1}>
            <article className="group">
              <div className="relative aspect-[15/16] overflow-hidden rounded-3xl bg-line">
                <Image
                  src={asset(m.img)}
                  alt={t(m.name, locale)}
                  fill
                  sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
              <div className="mt-5 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl md:text-2xl">{t(m.name, locale)}</h3>
                  <p className="mt-2 line-clamp-3 leading-relaxed text-muted">{t(m.bio, locale)}</p>
                </div>
                {m.linkedin && (
                  <a
                    href={m.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`LinkedIn — ${t(m.name, locale)}`}
                    className="grid size-10 shrink-0 place-items-center rounded-full border border-line transition hover:border-[#0a66c2] hover:bg-[#0a66c2] hover:text-white"
                  >
                    <Linkedin width={18} height={18} />
                  </a>
                )}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
