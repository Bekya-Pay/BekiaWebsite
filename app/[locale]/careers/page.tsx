import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import PageHero from "@/components/sections/PageHero";
import JobApplicationForm from "@/components/sections/JobApplicationForm";
import { type Locale, t, ui } from "@/lib/i18n";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "/careers/", t(ui.nav.jobs, locale));
}

/**
 * The careers page: a job application form of our own, in place of the Tally form the site used
 * to link to. It posts to POST /careers/apply and the applications land on the dashboard's
 * HR → Job Applications page (Context/Job-Applications.md).
 */
export default async function CareersPage({ params }: Props) {
  const { locale } = await params;
  const ar = locale === "ar";
  return (
    <>
      <PageHero
        eyebrow={t(ui.nav.jobs, locale)}
        title={ar ? "اشتغل معانا" : "Work with us"}
        body={
          ar
            ? "أهلاً بيك! يسعدنا نتعرف عليك أكتر. املأ الفورم اللي تحت للتقديم، وفريق الموارد البشرية هيراجع طلبك."
            : "Welcome! We're excited to learn more about you. Please fill out the form below to apply, and our HR team will review your application."
        }
      />
      <JobApplicationForm locale={locale} />
    </>
  );
}
