import GlowCard from "@/components/ui/GlowCard";
import type { Feedback } from "@/lib/api";
import { pick } from "@/lib/api";
import type { Locale } from "@/lib/i18n";

/** One client quote on a light card. Text, name, rating and photo all come from the backend. */
export default function TestimonialCard({ item, locale }: { item: Feedback; locale: Locale }) {
  const text = pick(item, "feedback", locale);
  const rating = item.rating == null ? null : Math.round(item.rating);
  return (
    <GlowCard className="flex h-full flex-col rounded-3xl border border-line bg-surface p-8 transition duration-500 hover:-translate-y-1 hover:shadow-[0_20px_40px_-24px_rgb(0_0_0/0.25)] md:p-10">
      <figure className="flex h-full flex-col">
        <svg aria-hidden viewBox="0 0 32 24" className="h-8 w-10 text-accent" fill="currentColor">
          <path d="M0 24V14.4C0 6.1 4.3 1.2 12.8 0l1.2 3.6C9.7 5 7.8 7.7 7.6 11.2H14V24H0Zm18 0V14.4C18 6.1 22.3 1.2 30.8 0L32 3.6c-4.3 1.4-6.2 4.1-6.4 7.6H32V24H18Z" />
        </svg>

        <blockquote className="mt-6 flex-1 text-lg leading-relaxed text-ink/90">{text}</blockquote>

        {rating !== null && (
          <div className="mt-6 text-lg text-accent" role="img" aria-label={`${rating} / 5`}>
            {"★".repeat(rating)}
            <span className="text-line">{"★".repeat(5 - rating)}</span>
          </div>
        )}

        <figcaption className="mt-6 flex items-center gap-4 border-t border-line pt-6">
          {item.image ? (
            // eslint-disable-next-line @next/next/no-img-element -- remote photo from the API
            <img src={item.image} alt="" loading="lazy" className="size-12 rounded-full object-cover ring-2 ring-accent" />
          ) : (
            <span aria-hidden className="grid size-12 place-items-center rounded-full bg-accent font-display text-xl text-accent-ink">
              {item.customer_name.charAt(0)}
            </span>
          )}
          <span className="font-semibold text-ink">{item.customer_name}</span>
        </figcaption>
      </figure>
    </GlowCard>
  );
}
