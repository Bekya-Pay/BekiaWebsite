"use client";

import { useMemo, useRef, useState } from "react";
import Reveal from "@/components/ui/Reveal";
import {
  POSITION_OTHER, RESUME_ACCEPT, RESUME_MAX_BYTES, type Choice, educationLevels, genders,
  hrContacts, maritalStatus, militaryService, positions, submitApplication, yearsExperience, yesNo,
} from "@/lib/careers";
import { type L, type Locale, t } from "@/lib/i18n";

/**
 * The job application form: three pages, exactly the ones the old Tally form had
 * (Job_Application_Form_Details.md), posted to POST /careers/apply as multipart.
 *
 * Every field is checked here first, in the visitor's own language, so the API's English answers
 * are only a fallback. A value sent to the API is always a CODE (lib/careers.ts), never a label.
 */

type Values = Record<string, string>;
type Errors = Record<string, string>;

const bilingual = (ar: string, en: string): L => ({ ar, en });

// ── Copy ───────────────────────────────────────────────────────────────────────────────────────
const copy = {
  step: bilingual("خطوة", "Step"),
  of: bilingual("من", "of"),
  next: bilingual("التالي", "Next"),
  back: bilingual("السابق", "Back"),
  submit: bilingual("إرسال الطلب", "Submit application"),
  sending: bilingual("جاري الإرسال…", "Sending…"),
  required: bilingual("مطلوب", "required"),
  optional: bilingual("اختياري", "optional"),
  pick: bilingual("اختر…", "Select…"),
  fixErrors: bilingual("راجع الحقول المظللة بالأحمر قبل المتابعة.", "Please check the highlighted fields before continuing."),
  failed: bilingual("لم نستطع إرسال الطلب. راجع البيانات وحاول مرة أخرى.", "We couldn't send your application. Please check your details and try again."),
  thanksTitle: bilingual("تم استلام طلبك", "Your application is in"),
  thanksBody: bilingual(
    "شكراً لاهتمامك بالعمل مع بيكيا باي. فريق الموارد البشرية هيراجع طلبك، وهنتواصل معاك لو كانت خبرتك مناسبة للوظيفة.",
    "Thank you for your interest in working with Bekya Pay. Our HR team will review your application and get in touch if your experience fits the role.",
  ),
  another: bilingual("إرسال طلب آخر", "Send another application"),
  pages: [
    bilingual("الوظيفة والبيانات الشخصية", "Position & personal details"),
    bilingual("المؤهل والخبرة", "Education & experience"),
    bilingual("بيانات عامة", "General information"),
  ],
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
  position: bilingual("الوظيفة المتقدم لها", "Applying for position"),
  positionOther: bilingual("اكتب اسم الوظيفة", "Type the position"),
  personal: bilingual("البيانات الشخصية", "Personal information"),
  fullName: bilingual("الاسم بالكامل", "Full name"),
  birthDate: bilingual("تاريخ الميلاد", "Date of birth"),
  nationalId: bilingual("الرقم القومي", "ID number"),
  gender: bilingual("النوع", "Gender"),
  military: bilingual("الموقف من التجنيد", "Military service"),
  marital: bilingual("الحالة الاجتماعية", "Marital status"),
  phone: bilingual("رقم الموبايل", "Phone number"),
  phone2: bilingual("رقم موبايل آخر", "Phone number 2"),
  email: bilingual("البريد الإلكتروني", "Email address"),
  address: bilingual("العنوان (المدينة، المنطقة)", "Address (city, region)"),
  portfolio: bilingual("رابط لينكدإن أو أعمالك", "Portfolio or LinkedIn profile"),
  education: bilingual("المؤهل الدراسي", "Education level"),
  university: bilingual("الجامعة أو المعهد", "University or institute"),
  gradYear: bilingual("سنة التخرج", "Graduation year"),
  experience: bilingual("سنوات الخبرة", "Years of experience"),
  jobTitle: bilingual("المسمى الوظيفي الحالي أو الأخير", "Current or last job title"),
  company: bilingual("الشركة الحالية أو الأخيرة", "Current or last company"),
  currentSalary: bilingual("الراتب الحالي (جنيه شهرياً)", "Current salary (EGP / month)"),
  expectedSalary: bilingual("الراتب المتوقع (جنيه شهرياً)", "Expected salary (EGP / month)"),
  keySkills: bilingual(
    "بناءً على سنوات خبرتك، ما هي أهم المهارات والمهام التي تتقنها؟",
    "Based on your years of experience, what are the key skills and tasks you are most experienced and confident in?",
  ),
  startDate: bilingual("إمتى تقدر تبدأ معانا؟", "When can you start with us?"),
  startDateHint: bilingual("مثال: فوراً، بعد شهر، بعد انتهاء فترة الإنذار", "e.g. immediately, in a month, after my notice period"),
  resume: bilingual("ارفع سيرتك الذاتية", "Upload your CV"),
  resumeHint: bilingual("ملف PDF أو Word، بحد أقصى 5 ميجابايت", "PDF or Word, up to 5 MB"),
  resumePick: bilingual("اختر ملف", "Choose a file"),
  resumeChange: bilingual("تغيير الملف", "Change file"),
  hrContact: bilingual("مين من فريق الموارد البشرية بيتابع معاك؟", "Who from HR is following up with you?"),
  license: bilingual("معاك رخصة قيادة سارية؟", "Do you hold a valid driving licence?"),
  travel: bilingual("مستعد للسفر داخل مصر لو الوظيفة طلبت؟", "Are you comfortable travelling within Egypt when the job requires it?"),
  smoker: bilingual("هل أنت مدخن؟", "Are you a smoker?"),
  health: bilingual("عندك أي حالة صحية أو مرض مزمن؟", "Do you have any health conditions or chronic illnesses?"),
  healthDetails: bilingual("لو نعم، اذكر تفاصيل مختصرة", "If yes, please provide brief details"),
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

/** The fields of each page, so "Next" only checks the page the visitor is on. */
const PAGE_FIELDS: string[][] = [
  ["position", "position_other", "full_name", "birth_date", "national_id", "gender", "military_service",
    "marital_status", "phone", "phone2", "email", "address", "portfolio_url"],
  ["education_level", "university", "graduation_year", "years_experience", "current_job_title",
    "current_company", "current_salary", "expected_salary", "key_skills", "start_availability", "resume"],
  ["hr_contact", "driving_license", "can_travel", "smoker", "health_condition", "health_details"],
];

function validate(values: Values, resume: File | null, locale: Locale): Errors {
  const errors: Errors = {};
  const say = (value: L) => t(value, locale);
  const need = (field: string) => {
    if (!values[field]?.trim()) errors[field] = say(copy.errRequired);
  };

  // Page 1
  need("position");
  if (values.position === POSITION_OTHER) need("position_other");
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
  need("phone2");
  if (values.phone2 && !isEgyptMobile(values.phone2) && values.phone2.replace(/\D/g, "").length < 7) {
    errors.phone2 = say(copy.errPhone2);
  }
  need("email");
  if (values.email && !EMAIL_RE.test(values.email.trim())) errors.email = say(copy.errEmail);
  need("address");
  if (values.portfolio_url?.trim()) {
    const link = values.portfolio_url.trim();
    const withScheme = /^https?:\/\//i.test(link) ? link : `https://${link}`;
    try {
      if (!new URL(withScheme).hostname.includes(".")) throw new Error("no host");
    } catch {
      errors.portfolio_url = say(copy.errUrl);
    }
  }

  // Page 2
  need("education_level");
  need("years_experience");
  need("key_skills");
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

  // Page 3
  need("hr_contact");
  need("driving_license");
  need("can_travel");
  need("smoker");
  need("health_condition");
  if (values.health_condition === "yes") need("health_details");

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

const borderFor = (error?: string) => (error ? "border-red-500" : "border-line focus:border-ink");

export default function JobApplicationForm({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const say = (value: L) => t(value, locale);

  const [page, setPage] = useState(0);
  const [values, setValues] = useState<Values>({});
  const [resume, setResume] = useState<File | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const set = (field: string) => (value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    // Clearing an error as it is fixed, rather than only on the next "Next"
    setErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));
  };

  const allErrors = useMemo(() => validate(values, resume, locale), [values, resume, locale]);

  const scrollUp = () => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  /** Shows this page's errors; true when the page is clean. */
  const checkPage = (index: number) => {
    const shown: Errors = {};
    for (const field of PAGE_FIELDS[index]) if (allErrors[field]) shown[field] = allErrors[field];
    setErrors((prev) => ({ ...prev, ...Object.fromEntries(PAGE_FIELDS[index].map((f) => [f, shown[f] || ""])) }));
    return Object.keys(shown).length === 0;
  };

  const goNext = () => {
    if (!checkPage(page)) return scrollUp();
    setPage((p) => Math.min(p + 1, PAGE_FIELDS.length - 1));
    scrollUp();
  };

  const goBack = () => {
    setPage((p) => Math.max(p - 1, 0));
    scrollUp();
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending) return;
    // Every page, not just the last: a field could have been emptied after passing
    for (let i = 0; i < PAGE_FIELDS.length; i += 1) {
      if (!checkPage(i)) {
        setPage(i);
        setSendError(say(copy.fixErrors));
        scrollUp();
        return;
      }
    }
    if (!resume) return;

    setSending(true);
    setSendError(null);
    try {
      // Booleans as the API reads them; optional text left out when empty
      const fields: Values = {
        position: values.position,
        full_name: values.full_name.trim(),
        birth_date: values.birth_date,
        national_id: values.national_id.trim(),
        gender: values.gender,
        military_service: values.military_service,
        marital_status: values.marital_status,
        phone: values.phone.trim(),
        phone2: values.phone2.trim(),
        email: values.email.trim(),
        address: values.address.trim(),
        education_level: values.education_level,
        years_experience: values.years_experience,
        key_skills: values.key_skills.trim(),
        start_availability: values.start_availability.trim(),
        hr_contact: values.hr_contact,
        driving_license: String(values.driving_license === "yes"),
        can_travel: String(values.can_travel === "yes"),
        smoker: String(values.smoker === "yes"),
        health_condition: String(values.health_condition === "yes"),
      };
      const optionalFields = ["position_other", "university", "graduation_year", "current_job_title",
        "current_company", "current_salary", "expected_salary", "portfolio_url", "health_details"];
      for (const field of optionalFields) {
        const value = values[field]?.trim();
        if (value) fields[field] = value;
      }
      // Only meaningful with "yes", and the API refuses details without the condition
      if (values.health_condition !== "yes") delete fields.health_details;
      if (values.position !== POSITION_OTHER) delete fields.position_other;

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
    setPage(0);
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

  const lastPage = PAGE_FIELDS.length - 1;

  return (
    <div ref={topRef} className="mx-auto max-w-4xl scroll-mt-28 px-4 py-16 md:py-24">
      {/* Where we are: a label and a bar, so the three pages are never a surprise */}
      <div className="mb-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-semibold">{say(copy.pages[page])}</span>
          <span className="text-muted">
            {say(copy.step)} {page + 1} {say(copy.of)} {PAGE_FIELDS.length}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-500"
            style={{ width: `${((page + 1) / PAGE_FIELDS.length) * 100}%` }}
          />
        </div>
      </div>

      {sendError && (
        <p className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700">
          {sendError}
        </p>
      )}

      <form onSubmit={onSubmit} noValidate className="rounded-3xl border border-line bg-surface p-6 md:p-10">
        {/* ── Page 1: the position and who is applying ─────────────────────────────────────── */}
        {page === 0 && (
          <div className="grid gap-6 md:grid-cols-2">
            <Field label={say(copy.position)} error={errors.position} required locale={locale} wide>
              {select("position", positions)}
            </Field>
            {values.position === POSITION_OTHER && (
              <Field label={say(copy.positionOther)} error={errors.position_other} required locale={locale} wide>
                {textInput("position_other", { type: "text", maxLength: 150 })}
              </Field>
            )}

            <h3 className="mt-2 text-xl md:col-span-2">{say(copy.personal)}</h3>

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
            <Field label={say(copy.phone2)} error={errors.phone2} required locale={locale}>
              {textInput("phone2", { type: "tel", placeholder: "01112345678", dir: "ltr", maxLength: 20 })}
            </Field>
            <Field label={say(copy.email)} error={errors.email} required locale={locale}>
              {textInput("email", { type: "email", autoComplete: "email", placeholder: "name@example.com", dir: "ltr", maxLength: 150 })}
            </Field>
            <Field label={say(copy.address)} error={errors.address} required locale={locale}>
              {textInput("address", { type: "text", maxLength: 255, placeholder: ar ? "الإسكندرية، محرم بك" : "Alexandria, Moharram Bek" })}
            </Field>
            <Field label={say(copy.portfolio)} error={errors.portfolio_url} locale={locale} wide>
              {textInput("portfolio_url", { type: "url", placeholder: "https://linkedin.com/in/yourprofile", dir: "ltr", maxLength: 500 })}
            </Field>
          </div>
        )}

        {/* ── Page 2: education, experience and the CV ─────────────────────────────────────── */}
        {page === 1 && (
          <div className="grid gap-6 md:grid-cols-2">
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

            <Field label={say(copy.keySkills)} error={errors.key_skills} required locale={locale} wide>
              <textarea
                value={values.key_skills ?? ""}
                onChange={(e) => set("key_skills")(e.target.value)}
                rows={6}
                maxLength={5000}
                className={`${fieldBox} ${borderFor(errors.key_skills)} resize-y`}
              />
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
          </div>
        )}

        {/* ── Page 3: general information ──────────────────────────────────────────────────── */}
        {page === 2 && (
          <div className="grid gap-6 md:grid-cols-2">
            <Field label={say(copy.hrContact)} error={errors.hr_contact} required locale={locale} wide>
              {select("hr_contact", hrContacts)}
            </Field>
            {yesNoField("driving_license", copy.license)}
            {yesNoField("can_travel", copy.travel)}
            {yesNoField("smoker", copy.smoker)}
            {yesNoField("health_condition", copy.health)}
            {values.health_condition === "yes" && (
              <Field label={say(copy.healthDetails)} error={errors.health_details} required locale={locale} wide>
                {textInput("health_details", { type: "text", maxLength: 500 })}
              </Field>
            )}
          </div>
        )}

        {/* ── Moving between the pages ─────────────────────────────────────────────────────── */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <button
            type="button"
            onClick={goBack}
            disabled={page === 0}
            className="inline-flex items-center justify-center rounded-full border border-line px-6 py-3 text-sm font-semibold transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            {say(copy.back)}
          </button>
          {page < lastPage ? (
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center justify-center rounded-full bg-accent px-8 py-3 text-sm font-semibold text-accent-ink transition hover:brightness-95"
            >
              {say(copy.next)}
            </button>
          ) : (
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center justify-center rounded-full bg-accent px-8 py-3 text-sm font-semibold text-accent-ink transition hover:brightness-95 disabled:cursor-wait disabled:opacity-70"
            >
              {sending ? say(copy.sending) : say(copy.submit)}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
