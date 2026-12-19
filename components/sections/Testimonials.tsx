"use client";

import SectionHeader from "@/components/ui/SectionHeader";
import Slider from "@/components/ui/Slider";
import TestimonialCard from "@/components/ui/TestimonialCard";
import { getFeedback } from "@/lib/api";
import { type Locale } from "@/lib/i18n";
import { useRemote } from "@/lib/useRemote";

/** Slider of client quotes from the dashboard, each in the same card. Left out when there are none. */
export default function Testimonials({ locale, index }: { locale: Locale; index?: number }) {
  const ar = locale === "ar";
  const { items, ref } = useRemote(getFeedback);

  // Staff left the section empty, or the request failed: leave it out.
  if (items && !items.length) return null;

  return (
    <section ref={ref} id="testimonials" className="scroll-mt-20 py-12 md:py-16">
      <Slider
        ar={ar}
        loading={items === null}
        skeletonClass="h-72"
        header={
          <SectionHeader
            index={index}
            eyebrow={ar ? "آراء عملائنا" : "Testimonials"}
            title={ar ? "عملاؤنا بيقولوا إيه" : "What our clients say"}
          />
        }
      >
        {items?.map((x) => <TestimonialCard key={x.id} item={x} locale={locale} />)}
      </Slider>
    </section>
  );
}
