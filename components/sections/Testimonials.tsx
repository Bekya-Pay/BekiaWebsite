"use client";

import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";
import TestimonialCard from "@/components/ui/TestimonialCard";
import { getFeedback } from "@/lib/api";
import { type Locale } from "@/lib/i18n";
import { useRemote } from "@/lib/useRemote";

/** Up to three client quotes from the dashboard, each in the same card. Left out when there are none. */
export default function Testimonials({ locale, index }: { locale: Locale; index?: number }) {
  const ar = locale === "ar";
  const { items, ref } = useRemote(getFeedback);

  // Staff left the section empty, or the request failed: leave it out.
  if (items && !items.length) return null;

  return (
    <section ref={ref} id="testimonials" className="scroll-mt-20 mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
      <SectionHeader
        index={index}
        eyebrow={ar ? "آراء عملائنا" : "Testimonials"}
        title={ar ? "عملاؤنا بيقولوا إيه" : "What our clients say"}
      />
      <div className="grid gap-5 md:grid-cols-3">
        {items === null
          ? Array.from({ length: 3 }, (_, i) => <div key={i} className="h-72 animate-pulse rounded-3xl bg-line" />)
          : items.slice(0, 3).map((x, i) => (
              <Reveal key={x.id} delay={i * 0.1} className="h-full">
                <TestimonialCard item={x} locale={locale} />
              </Reveal>
            ))}
      </div>
    </section>
  );
}
