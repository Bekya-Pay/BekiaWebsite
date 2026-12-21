"use client";

import { useRef, useState } from "react";
import Reveal from "@/components/ui/Reveal";
import {
  GOVERNORATE_OTHER, RESUME_ACCEPT, RESUME_MAX_BYTES, type Choice, educationLevels, genders,
  governorates, maritalStatus, militaryService, submitApplication, yearsExperience, yesNo,
} from "@/lib/careers";
import { type L, type Locale, t } from "@/lib/i18n";

/**
 * The job application form: ONE page, posted to POST /careers/apply as multipart.
 *
 * Shaped by HR on 2026-12-21 (Context/Job-Applications.md): one page instead of the old three
 * steps, the position typed rather than picked from a list, the governorate picked from a list,
 * the second phone and the LinkedIn link optional, and the key-skills, smoker, health and
 * "who from HR" questions dropped.
 *
 * Every field is checked here first, in the visitor's own language, so the API's English answers
 * are only a fallback. A value sent to the API is always a CODE (lib/careers.ts), never a label.
 */

type Values = Record<string, string>;
type Errors = Record<string, string>;

const bilingual = (ar: string, en: string): L => ({ ar, en });

// ── Copy ───────────────────────────────────────────────────────────────────────────────────────
const copy = {
  submit: bilingual("إرسال الطلب", "Submit application"),
  sending: bilingual("جاري الإرسال…", "Sending…"),
  required: bilingual("مطلوب", "required"),
  optional: bilingual("اختياري", "optional"),
  pick: bilingual("اختر…", "Select…"),
  fixErrors: bilingual("راجع الحقول المظللة بالأحمر قبل الإرسال.", "Please check the highlighted fields before submitting."),
  failed: bilingual("لم نستطع إرسال الطلب. راجع البيانات وحاول مرة أخرى.", "We couldn't send your application. Please check your details and try again."),
  thanksTitle: bilingual("تم استلام طلبك", "Your application is in"),
  thanksBody: bilingual(
    "شكراً لاهتمامك بالعمل مع بيكيا باي. فريق الموارد البشرية هيراجع طلبك، وهنتواصل معاك لو كانت خبرتك مناسبة للوظيفة.",
    "Thank you for your interest in working with Bekya Pay. Our HR team will review your application and get in touch if your experience fits the role.",
  ),
  another: bilingual("إرسال طلب آخر", "Send another application"),
  // Section headings
  sectionPosition: bilingual("الوظيفة", "The position"),
  sectionPersonal: bilingual("البيانات الشخصية", "Personal information"),
  sectionEducation: bilingual("المؤهل والخبرة", "Education & experience"),
  sectionGeneral: bilingual("بيانات عامة", "General information"),
  // Field errors
  errRequired: bilingual("هذا الحقل مطلوب", "This field is required"),
  errEmail: bilingual("البريد الإلكتروني غير صحيح", "This email address is not valid"),
  errPhone: bilingual("رقم موبايل مصري غير صحيح (يبدأ بـ 010 أو 011 أو 012 أو 015)", "Not a valid Egyptian mobile number (010, 011, 012 or 015)"),
  errPhone2: bilingual("رقم غير صحيح", "Not a valid number"),
  errId: bilingual("الرقم القومي 14 رقم", "The national ID is 14 digits"),
  errAge: bilingual("لازم يكون عمرك 16 سنة على الأقل", "You must be at least 16 years old"),
  errDate: bilingual("تاريخ غير صحيح", "Not a valid date"),
  errNumber: bilingual("أدخل رقم صحيح", "Enter a valid number"),
  errYear: bilingual("سنة غير صحيحة", "Not a valid year"),
  errUrl: bilingual("الرابط غير صحيح", "This link is not valid"),
  errResume: bilingual("ارفع السيرة الذاتية (PDF أو Word)", "Upload your CV (PDF or Word)"),
  errResumeType: bilingual("الملف لازم يكون PDF أو Word", "The file must be a PDF or a Word document"),
  errResumeSize: bilingual("حجم الملف أكبر من 5 ميجابايت", "The file is larger than 5 MB"),
  // Labels
  position: bilingual("الوظيفة المتقدم لها", "The position you are applying for"),
  positionHint: bilingual("اكتب اسم الوظيفة اللي عايز تقدم عليها", "Type the job title you would like to apply for"),
  fullName: bilingual("الاسم بالكامل", "Full name"),
  birthDate: bilingual("تاريخ الميلاد", "Date of birth"),
  nationalId: bilingual("الرقم القومي", "ID number"),
  gender: bilingual("النوع", "Gender"),
  military: bilingual("الموقف من التجنيد", "Military service"),
  marital: bilingual("الحالة الاجتماعية", "Marital status"),
  phone: bilingual("رقم الموبايل", "Phone number"),
  phone2: bilingual("رقم موبايل آخر", "Phone number 2"),
  email: bilingual("البريد الإلكتروني", "Email address"),
  governorate: bilingual("المحافظة", "Governorate"),
  governorateOther: bilingual("اكتب اسم المحافظة", "Type the governorate"),
  address: bilingual("العنوان بالتفصيل (المدينة، المنطقة)", "Address in detail (city, area)"),
  portfolio: bilingual("رابط لينكدإن أو أعمالك", "Portfolio or LinkedIn profile"),
  education: bilingual("المؤهل الدراسي", "Education level"),
  university: bilingual("الجامعة أو المعهد", "University or institute"),
  gradYear: bilingual("سنة التخرج", "Graduation year"),
  experience: bilingual("سنوات الخبرة", "Years of experience"),
  jobTitle: bilingual("المسمى الوظيفي الحالي أو الأخير", "Current or last job title"),
  company: bilingual("الشركة الحالية أو الأخيرة", "Current or last company"),
  currentSalary: bilingual("الراتب الحالي (جنيه شهرياً)", "Current salary (EGP / month)"),
  expectedSalary: bilingual("الراتب المتوقع (جنيه شهرياً)", "Expected salary (EGP / month)"),
  startDate: bilingual("إمتى تقدر تبدأ معانا؟", "When can you start with us?"),
  startDateHint: bilingual("مثال: فوراً، بعد شهر، بعد انتهاء فترة الإنذار", "e.g. immediately, in a month, after my notice period"),
  resume: bilingual("ارفع سيرتك الذاتية", "Upload your CV"),
  resumeHint: bilingual("ملف PDF أو Word، بحد أقصى 5 ميجابايت", "PDF or Word, up to 5 MB"),
  resumePick: bilingual("اختر ملف", "Choose a file"),
  resumeChange: bilingual("تغيير الملف", "Change file"),
  license: bilingual("معاك رخصة قيادة سارية؟", "Do you hold a valid driving licence?"),
  travel: bilingual("مستعد للسفر داخل مصر لو الوظيفة طلبت؟", "Are you comfortable travelling within Egypt when the job requires it?"),
} as const;

// ── Validation ─────────────────────────────────────────────────────────────────────────────────
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

/** Accepts 01012345678, 1012345678, +201012345678 and the same with spaces or dashes. */
const isEgyptMobile = (raw: string) => {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  while (digits.length > 10 && digits.startsWith("20")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^1[0125]\d{8}$/.test(digits);
};

const yearsSince = (date: string) => (Date.now() - new Date(`${date}T00:00:00Z`).getTime()) / (365.25 * 24 * 3600 * 1000);

function validate(values: Values, resume: File | null, locale: Locale): Errors {
  const errors: Errors = {};
  const say = (value: L) => t(value, locale);
  const need = (field: string) => {
    if (!values[field]?.trim()) errors[field] = say(copy.errRequired);
  };

  // The position — typed, not picked
  need("position");

  // Personal information
  need("full_name");
  need("birth_date");
  if (values.birth_date) {
    const age = yearsSince(values.birth_date);
    if (!Number.isFinite(age) || age > 80) errors.birth_date = say(copy.errDate);
    else if (age < 16) errors.birth_date = say(copy.errAge);
  }
  need("national_id");
  if (values.national_id && !/^\d{14}$/.test(values.national_id.trim())) errors.national_id = say(copy.errId);
  need("gender");
  need("military_service");
  need("marital_status");
  need("phone");
  if (values.phone && !isEgyptMobile(values.phone)) errors.phone = say(copy.errPhone);
  // Optional since 2026-12-21, but still checked when it is filled in
  if (values.phone2?.trim() && !isEgyptMobile(values.phone2) && values.phone2.replace(/\D/g, "").length < 7) {
    errors.phone2 = say(copy.errPhone2);
  }
  need("email");
  if (values.email && !EMAIL_RE.test(values.email.trim())) errors.email = say(copy.errEmail);
  need("governorate");
  if (values.governorate === GOVERNORATE_OTHER) need("governorate_other");
  if (values.portfolio_url?.trim()) {
    const link = values.portfolio_url.trim();
    const withScheme = /^https?:\/\//i.test(link) ? link : `https://${link}`;
    try {
      if (!new URL(withScheme).hostname.includes(".")) throw new Error("no host");
    } catch {
      errors.portfolio_url = say(copy.errUrl);
    }
  }

  // Education and experience
  need("education_level");
  need("years_experience");
  need("start_availability");
  const thisYear = new Date().getFullYear();
  if (values.graduation_year?.trim()) {
    const year = Number(values.graduation_year);
    if (!Number.isInteger(year) || year < 1950 || year > thisYear + 7) errors.graduation_year = say(copy.errYear);
  }
  for (const field of ["current_salary", "expected_salary"]) {
    if (values[field]?.trim()) {
      const amount = Number(values[field]);
      if (!Number.isFinite(amount) || amount < 0) errors[field] = say(copy.errNumber);
    }
  }
  if (!resume) errors.resume = say(copy.errResume);
  else {
    const type = resume.name.split(".").pop()?.toLowerCase() || "";
    if (!["pdf", "doc", "docx"].includes(type)) errors.resume = say(copy.errResumeType);
    else if (resume.size > RESUME_MAX_BYTES) errors.resume = say(copy.errResumeSize);
  }

  // General information
  need("driving_license");
  need("can_travel");

  return errors;
}

// ── Field shells ───────────────────────────────────────────────────────────────────────────────
const fieldBox = "w-full rounded-2xl border bg-surface px-4 py-3 text-base outline-none transition placeholder:text-muted/60";

function Field({
  label, hint, error, required: isRequired, locale, children, wide,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  locale: Locale;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={`flex flex-col gap-2 ${wide ? "md:col-span-2" : ""}`}>
      <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
        {label}
        <span className={`text-xs font-normal ${isRequired ? "text-accent-ink/60" : "text-muted"}`}>
          {isRequired ? `(${t(copy.required, locale)})` : `(${t(copy.optional, locale)})`}
        </span>
      </span>
      {children}
      {hint && !error && <span className="text-xs text-muted">{hint}</span>}
      {error && <span className="text-xs font-semibold text-red-600">{error}</span>}
    </label>
  );
}

/** One titled block of the single page, so a long form still reads as a few short parts. */
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line pt-8 first:border-0 first:pt-0">
      <h3 className="mb-6 text-xl">{title}</h3>
      <div className="grid gap-6 md:grid-cols-2">{children}</div>
    </section>
  );
}

const borderFor = (error?: string) => (error ? "border-red-500" : "border-line focus:border-ink");

export default function JobApplicationForm({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const say = (value: L) => t(value, locale);

  const [values, setValues] = useState<Values>({});
  const [resume, setResume] = useState<File | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const set = (field: string) => (value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    // Clearing an error as it is fixed, rather than only on the next submit
    setErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));
  };

  const scrollUp = () => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending) return;

    const found = validate(values, resume, locale);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setSendError(say(copy.fixErrors));
      scrollUp();
      return;
    }
    if (!resume) return;

    setSending(true);
    setSendError(null);
    try {
      // Booleans as the API reads them; optional text left out when empty
      const fields: Values = {
        position: values.position.trim(),
        full_name: values.full_name.trim(),
        birth_date: values.birth_date,
        national_id: values.national_id.trim(),
        gender: values.gender,
        military_service: values.military_service,
        marital_status: values.marital_status,
        phone: values.phone.trim(),
        email: values.email.trim(),
        governorate: values.governorate,
        education_level: values.education_level,
        years_experience: values.years_experience,
        start_availability: values.start_availability.trim(),
        driving_license: String(values.driving_license === "yes"),
        can_travel: String(values.can_travel === "yes"),
      };
      const optionalFields = ["governorate_other", "address", "phone2", "university", "graduation_year",
        "current_job_title", "current_company", "current_salary", "expected_salary", "portfolio_url"];
      for (const field of optionalFields) {
        const value = values[field]?.trim();
        if (value) fields[field] = value;
      }
      // Only meaningful with "Other"; the API ignores it for a listed governorate
      if (values.governorate !== GOVERNORATE_OTHER) delete fields.governorate_other;

      const message = await submitApplication(fields, resume, locale);
      setDone(message || say(copy.thanksBody));
      scrollUp();
    } catch (error) {
      const reason = error instanceof Error ? error.message : "";
      setSendError(reason || say(copy.failed));
      scrollUp();
    } finally {
      setSending(false);
    }
  };

  const restart = () => {
    setValues({});
    setResume(null);
    setErrors({});
    setSendError(null);
    setDone(null);
  };

  // ── Reusable inputs ──────────────────────────────────────────────────────────────────────────
  const textInput = (field: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input
      {...props}
      value={values[field] ?? ""}
      onChange={(e) => set(field)(e.target.value)}
      className={`${fieldBox} ${borderFor(errors[field])}`}
    />
  );

  const select = (field: string, options: Choice[], props: React.SelectHTMLAttributes<HTMLSelectElement> = {}) => (
    <select
      {...props}
      value={values[field] ?? ""}
      onChange={(e) => set(field)(e.target.value)}
      className={`${fieldBox} ${borderFor(errors[field])} appearance-none`}
    >
      <option value="">{say(copy.pick)}</option>
      {options.map((option) => (
        <option key={option.code} value={option.code}>
          {say(option.label)}
        </option>
      ))}
    </select>
  );

  /** A yes / no question as two pills — one tap on a phone, no dropdown to open. */
  const yesNoField = (field: string, label: L) => (
    <div className="flex flex-col gap-2">
      <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
        {say(label)}
        <span className="text-xs font-normal text-accent-ink/60">({say(copy.required)})</span>
      </span>
      <div className="flex gap-3">
        {yesNo.map((option) => {
          const picked = values[field] === option.code;
          return (
            <button
              key={option.code}
              type="button"
              onClick={() => set(field)(option.code)}
              aria-pressed={picked}
              className={`rounded-full border px-6 py-2.5 text-sm font-semibold transition ${
                picked ? "border-ink bg-accent text-accent-ink" : `bg-surface ${errors[field] ? "border-red-500" : "border-line"} hover:border-ink`
              }`}
            >
              {say(option.label)}
            </button>
          );
        })}
      </div>
      {errors[field] && <span className="text-xs font-semibold text-red-600">{errors[field]}</span>}
    </div>
  );

  // ── The thank-you panel ──────────────────────────────────────────────────────────────────────
  if (done) {
    return (
      <div ref={topRef} className="mx-auto max-w-3xl scroll-mt-28 px-4 py-20 md:py-28">
        <Reveal className="rounded-3xl border border-line bg-surface p-8 text-center md:p-12">
          <div className="mx-auto mb-6 grid size-16 place-items-center rounded-full bg-accent text-3xl text-accent-ink">✓</div>
          <h2 className="text-3xl md:text-4xl">{say(copy.thanksTitle)}</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">{done}</p>
          <button
            type="button"
            onClick={restart}
            className="mt-8 inline-flex items-center justify-center rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-dark-2"
          >
            {say(copy.another)}
          </button>
        </Reveal>
      </div>
    );
  }

  return (
    <div ref={topRef} className="mx-auto max-w-4xl scroll-mt-28 px-4 py-16 md:py-24">
      {sendError && (
        <p className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700">
          {sendError}
        </p>
      )}

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8 rounded-3xl border border-line bg-surface p-6 md:p-10">
        {/* ── The position: typed, no list ──────────────────────────────────────────────────── */}
        <Section title={say(copy.sectionPosition)}>
          <Field label={say(copy.position)} hint={say(copy.positionHint)} error={errors.position} required locale={locale} wide>
            {textInput("position", {
              type: "text",
              maxLength: 100,
              placeholder: ar ? "مثال: أخصائي موارد بشرية" : "e.g. HR Specialist",
            })}
          </Field>
        </Section>

        {/* ── Who is applying ───────────────────────────────────────────────────────────────── */}
        <Section title={say(copy.sectionPersonal)}>
          <Field label={say(copy.fullName)} error={errors.full_name} required locale={locale}>
            {textInput("full_name", { type: "text", autoComplete: "name", maxLength: 150 })}
          </Field>
          <Field label={say(copy.birthDate)} error={errors.birth_date} required locale={locale}>
            {textInput("birth_date", { type: "date", max: new Date().toISOString().slice(0, 10) })}
          </Field>
          <Field label={say(copy.nationalId)} error={errors.national_id} required locale={locale}>
            {textInput("national_id", { type: "text", inputMode: "numeric", maxLength: 14, placeholder: "29505325001320", dir: "ltr" })}
          </Field>
          <Field label={say(copy.gender)} error={errors.gender} required locale={locale}>
            {select("gender", genders)}
          </Field>
          <Field label={say(copy.military)} error={errors.military_service} required locale={locale}>
            {select("military_service", militaryService)}
          </Field>
          <Field label={say(copy.marital)} error={errors.marital_status} required locale={locale}>
            {select("marital_status", maritalStatus)}
          </Field>
          <Field label={say(copy.phone)} error={errors.phone} required locale={locale}>
            {textInput("phone", { type: "tel", autoComplete: "tel", placeholder: "01012345678", dir: "ltr", maxLength: 20 })}
          </Field>
          <Field label={say(copy.phone2)} error={errors.phone2} locale={locale}>
            {textInput("phone2", { type: "tel", placeholder: "01112345678", dir: "ltr", maxLength: 20 })}
          </Field>
          <Field label={say(copy.email)} error={errors.email} required locale={locale} wide>
            {textInput("email", { type: "email", autoComplete: "email", placeholder: "name@example.com", dir: "ltr", maxLength: 150 })}
          </Field>
          <Field label={say(copy.governorate)} error={errors.governorate} required locale={locale}>
            {select("governorate", governorates)}
          </Field>
          {values.governorate === GOVERNORATE_OTHER && (
            <Field label={say(copy.governorateOther)} error={errors.governorate_other} required locale={locale}>
              {textInput("governorate_other", { type: "text", maxLength: 100 })}
            </Field>
          )}
          <Field label={say(copy.address)} error={errors.address} locale={locale} wide>
            {textInput("address", { type: "text", maxLength: 255, placeholder: ar ? "محرم بك" : "Moharram Bek" })}
          </Field>
          <Field label={say(copy.portfolio)} error={errors.portfolio_url} locale={locale} wide>
            {textInput("portfolio_url", { type: "url", placeholder: "https://linkedin.com/in/yourprofile", dir: "ltr", maxLength: 500 })}
          </Field>
        </Section>

        {/* ── Education, experience and the CV ──────────────────────────────────────────────── */}
        <Section title={say(copy.sectionEducation)}>
          <Field label={say(copy.education)} error={errors.education_level} required locale={locale}>
            {select("education_level", educationLevels)}
          </Field>
          <Field label={say(copy.experience)} error={errors.years_experience} required locale={locale}>
            {select("years_experience", yearsExperience)}
          </Field>
          <Field label={say(copy.university)} error={errors.university} locale={locale}>
            {textInput("university", { type: "text", maxLength: 150 })}
          </Field>
          <Field label={say(copy.gradYear)} error={errors.graduation_year} locale={locale}>
            {textInput("graduation_year", { type: "number", inputMode: "numeric", min: 1950, max: new Date().getFullYear() + 7, dir: "ltr" })}
          </Field>
          <Field label={say(copy.jobTitle)} error={errors.current_job_title} locale={locale}>
            {textInput("current_job_title", { type: "text", maxLength: 150 })}
          </Field>
          <Field label={say(copy.company)} error={errors.current_company} locale={locale}>
            {textInput("current_company", { type: "text", maxLength: 150 })}
          </Field>
          <Field label={say(copy.currentSalary)} error={errors.current_salary} locale={locale}>
            {textInput("current_salary", { type: "number", inputMode: "numeric", min: 0, dir: "ltr" })}
          </Field>
          <Field label={say(copy.expectedSalary)} error={errors.expected_salary} locale={locale}>
            {textInput("expected_salary", { type: "number", inputMode: "numeric", min: 0, dir: "ltr" })}
          </Field>
          <Field label={say(copy.startDate)} hint={say(copy.startDateHint)} error={errors.start_availability} required locale={locale} wide>
            {textInput("start_availability", { type: "text", maxLength: 255 })}
          </Field>

          {/* The CV: the file name is shown once picked, so nobody submits the wrong file */}
          <div className="md:col-span-2">
            <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
              {say(copy.resume)}
              <span className="text-xs font-normal text-accent-ink/60">({say(copy.required)})</span>
            </span>
            <div
              className={`mt-2 flex flex-wrap items-center gap-4 rounded-2xl border border-dashed px-5 py-5 ${
                errors.resume ? "border-red-500" : "border-line"
              }`}
            >
              <label className="inline-flex cursor-pointer items-center justify-center rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-dark-2">
                {resume ? say(copy.resumeChange) : say(copy.resumePick)}
                <input
                  type="file"
                  accept={RESUME_ACCEPT}
                  className="sr-only"
                  onChange={(e) => {
                    setResume(e.target.files?.[0] ?? null);
                    setErrors((prev) => ({ ...prev, resume: "" }));
                  }}
                />
              </label>
              <span className="text-sm text-muted" dir="auto">
                {resume ? `${resume.name} · ${(resume.size / 1024 / 1024).toFixed(2)} MB` : say(copy.resumeHint)}
              </span>
            </div>
            {errors.resume && <span className="mt-2 block text-xs font-semibold text-red-600">{errors.resume}</span>}
          </div>
        </Section>

        {/* ── General information ───────────────────────────────────────────────────────────── */}
        <Section title={say(copy.sectionGeneral)}>
          {yesNoField("driving_license", copy.license)}
          {yesNoField("can_travel", copy.travel)}
        </Section>

        <div className="flex justify-end border-t border-line pt-6">
          <button
            type="submit"
            disabled={sending}
            className="inline-flex items-center justify-center rounded-full bg-accent px-8 py-3 text-sm font-semibold text-accent-ink transition hover:brightness-95 disabled:cursor-wait disabled:opacity-70"
          >
            {sending ? say(copy.sending) : say(copy.submit)}
          </button>
        </div>
      </form>
    </div>
  );
}
