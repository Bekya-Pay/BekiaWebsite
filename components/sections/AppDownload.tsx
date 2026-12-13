import Image from "next/image";
import Reveal from "@/components/ui/Reveal";
import { type Locale } from "@/lib/i18n";
import { site } from "@/lib/site";

const benefits = {
  ar: [
    { title: "احجز زيارة", text: "اطلب مندوب يجيلك لحد الباب في ثواني." },
    { title: "تابع كمياتك", text: "شوف وزن كل خامة بتبيعها وسعرها." },
    { title: "استلم فلوسك", text: "الفلوس بتنزل على محفظتك مباشرة." },
  ],
  en: [
    { title: "Book a pickup", text: "Request an agent to your door in seconds." },
    { title: "Track your quantities", text: "See the weight and price of everything you sell." },
    { title: "Get paid instantly", text: "Earnings land straight in your wallet." },
  ],
};

export default function AppDownload({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const badge =
    "block w-44 overflow-hidden rounded-xl transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-ink";

  return (
    <section id="download" className="scroll-mt-20 pt-16 md:pt-24" aria-labelledby="download-title">
      <Reveal>
        <div className="overflow-hidden bg-accent text-accent-ink">
          <div className="mx-auto flex max-w-7xl flex-col items-center px-6 pb-10 pt-14 text-center md:px-8 md:pb-12 md:pt-16">
            <h2 id="download-title" className="max-w-2xl text-balance text-4xl leading-tight md:text-5xl">
              {ar ? "حوّل خامات بيتك لفلوس في محفظتك" : "Turn your recyclables into wallet cash"}
            </h2>
            <p className="mt-5 max-w-xl text-lg opacity-80">
              {ar
                ? "حمّل التطبيق مجانًا وابدأ أول طلب لك النهاردة."
                : "Download the app for free and place your first pickup today."}
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a
                href={site.appStore}
                target="_blank"
                rel="noopener noreferrer"
                className={badge}
                aria-label={ar ? "حمّل من App Store" : "Download on the App Store"}
              >
                <Image src="/images/GetOnAppStore.png" alt="" width={180} height={60} className="h-auto w-full" />
              </a>
              <a
                href={site.playStore}
                target="_blank"
                rel="noopener noreferrer"
                className={badge}
                aria-label={ar ? "حمّل من Google Play" : "Get it on Google Play"}
              >
                <Image src="/images/GetOnGooglePlay.png" alt="" width={180} height={60} className="h-auto w-full" />
              </a>
            </div>

            <div className="relative mt-10 w-full max-w-xl">
              <div
                className="pointer-events-none absolute inset-x-0 top-[12%] mx-auto aspect-square w-[78%] rounded-full bg-accent-ink/10"
                aria-hidden
              />
              <Image
                src={`/images/bekya-phones-${ar ? "ar" : "en"}.webp`}
                alt={ar ? "شاشات تطبيق بيكيا باي" : "BekyaPay app screens"}
                width={1413}
                height={1118}
                sizes="(min-width:768px) 576px, 100vw"
                className="relative h-auto w-full"
              />
            </div>
          </div>

          <div className="border-t border-accent-ink/15 bg-accent-ink/[0.06]">
            <ul className="mx-auto grid max-w-7xl divide-y divide-accent-ink/15 md:grid-cols-3 md:divide-x md:divide-y-0 rtl:md:divide-x-reverse">
              {benefits[ar ? "ar" : "en"].map((b) => (
                <li key={b.title} className="px-6 py-6 text-center md:px-8 md:py-8">
                  <p className="text-xl font-bold">{b.title}</p>
                  <p className="mt-1 opacity-75">{b.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
