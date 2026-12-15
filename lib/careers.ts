/**
 * The careers page: the form's option lists and the call that sends an application.
 *
 * Every `code` here must exist in the backend's own list
 * (`BekiaBack/src/shared/jobApplication.ts`) — the API stores the code and refuses one it does not
 * know ("Unknown position"). The labels are ours: the backend holds only the English one, for the
 * dashboard and the Excel export, and never sees the Arabic.
 *
 * Positions come from the Tally form this page replaces (tally.so/r/WOx6XR), deduplicated: it
 * listed "Logistics Specialist" three times, "HR Specialist" twice and one blank option.
 * Add one at the END of `positions`, keeping "other" last, and in the backend file too.
 */

import type { L, Locale } from "./i18n";

export type Choice = { code: string; label: L };

const choice = (code: string, ar: string, en: string): Choice => ({ code, label: { ar, en } });

export const positions: Choice[] = [
  choice("data-analyst", "محلل بيانات", "Data Analyst"),
  choice("co-manufacturing-engineer", "مهندس تصنيع مشترك", "Co-Manufacturing Engineer"),
  choice("mechanical-engineer", "مهندس ميكانيكا", "Mechanical Engineer"),
  choice("costing-manager", "مدير التكاليف", "Costing Manager"),
  choice("purchasing-manager", "مدير المشتريات", "Purchasing Manager"),
  choice("hr-specialist", "أخصائي موارد بشرية", "HR Specialist"),
  choice("import-specialist", "أخصائي استيراد", "Import Specialist"),
  choice("export-admin", "إداري تصدير", "Export Admin"),
  choice("export-operations-specialist", "أخصائي عمليات تصدير", "Export Operations Specialist"),
  choice("senior-export-operation-specialist", "أخصائي عمليات تصدير أول", "Senior Export Operation Specialist"),
  choice("legal-affairs-specialist", "أخصائي شؤون قانونية", "Legal Affairs Specialist"),
  choice("local-purchasing-specialist", "أخصائي مشتريات محلية", "Local Purchasing Specialist"),
  choice("foreign-purchasing-specialist", "أخصائي مشتريات خارجية", "Foreign Purchasing Specialist"),
  choice("admin-assistant", "مساعد إداري", "Admin Assistant"),
  choice("co-manufacturing-quality-manager", "مدير جودة التصنيع المشترك", "Co Manufacturing Quality Manager"),
  choice("quality-manager", "مدير الجودة", "Quality Manager"),
  choice("legal-affairs-section-head", "رئيس قسم الشؤون القانونية", "Legal Affairs Section Head"),
  choice("logistics-specialist", "أخصائي لوجستيات", "Logistics Specialist"),
  choice("admin-supervisor", "مشرف إداري", "Admin Supervisor"),
  choice("admin-specialist", "أخصائي إداري", "Admin Specialist"),
  choice("general-accountant", "محاسب عام", "General Accountant"),
  choice("planning-section-head", "رئيس قسم التخطيط", "Planning Section Head"),
  choice("planning-engineer", "مهندس تخطيط", "Planning Engineer"),
  choice("key-account", "مسؤول حسابات رئيسية", "Key Account"),
  choice("production-engineer", "مهندس إنتاج", "Production Engineer"),
  choice("co-manufacturing-specialist", "أخصائي تصنيع مشترك", "Co Manufacturing Specialist"),
  choice("ceo-personal-assistant", "مساعد شخصي للرئيس التنفيذي", "CEO Personal Assistant"),
  choice("hse-officer", "مسؤول الصحة والسلامة والبيئة", "HSE Officer"),
  choice("hse-section-head", "رئيس قسم الصحة والسلامة والبيئة", "HSE Section Head"),
  choice("customer-service", "خدمة عملاء", "Customer Service"),
  choice("senior-hr-generalist", "أخصائي موارد بشرية عام أول", "Senior HR Generalist"),
  choice("hr-manager", "مدير الموارد البشرية", "HR Manager"),
  choice("it-manager", "مدير تكنولوجيا المعلومات", "IT Manager"),
  choice("it-specialist", "أخصائي تكنولوجيا المعلومات", "IT Specialist"),
  choice("administration-manager", "مدير الشؤون الإدارية", "Administration Manager"),
  choice("financial-manager", "المدير المالي", "Financial Manager"),
  choice("cost-manager", "مدير التكلفة", "Cost Manager"),
  choice("supply-chain-engineer", "مهندس سلاسل إمداد", "Supply Chain Engineer"),
  choice("purchasing-specialist", "أخصائي مشتريات", "Purchasing Specialist"),
  choice("procurement-section-head", "رئيس قسم التوريدات", "Procurement Section Head"),
  choice("marketing-manager", "مدير التسويق", "Marketing Manager"),
  choice("digital-marketing-specialist", "أخصائي تسويق رقمي", "Digital Marketing Specialist"),
  choice("warehouses-section-head", "رئيس قسم المخازن", "Warehouses Section Head"),
  choice("import-sales", "مبيعات استيراد", "Import Sales"),
  choice("export-sales", "مبيعات تصدير", "Export Sales"),
  choice("assistant-storekeeper", "مساعد أمين مخزن", "Assistant Storekeeper"),
  choice("export-section-head", "رئيس قسم التصدير", "Export Section Head"),
  choice("cost-accountant", "محاسب تكاليف", "Cost Accountant"),
  choice("stock-controller", "مراقب مخزون", "Stock Controller"),
  choice("other", "وظيفة أخرى", "Other"),
];

export const POSITION_OTHER = "other";

export const genders: Choice[] = [
  choice("male", "ذكر", "Male"),
  choice("female", "أنثى", "Female"),
];

export const militaryService: Choice[] = [
  choice("na", "لا ينطبق", "N/A"),
  choice("temporary_exemption", "إعفاء مؤقت", "Temporary exemption"),
  choice("permanent_exemption", "إعفاء نهائي", "Permanent exemption"),
  choice("completed", "أدى الخدمة", "Completed"),
];

export const maritalStatus: Choice[] = [
  choice("single", "أعزب / آنسة", "Single"),
  choice("married", "متزوج / متزوجة", "Married"),
  choice("divorced", "مطلق / مطلقة", "Divorced"),
  choice("widowed", "أرمل / أرملة", "Widowed"),
];

export const educationLevels: Choice[] = [
  choice("high_school", "ثانوية عامة", "High school"),
  choice("diploma", "دبلوم", "Diploma"),
  choice("bachelor", "بكالوريوس / ليسانس", "Bachelor's degree"),
  choice("master", "ماجستير", "Master's degree"),
  choice("phd", "دكتوراه", "PhD"),
  choice("other", "أخرى", "Other"),
];

export const yearsExperience: Choice[] = [
  choice("0-1", "أقل من سنة", "Less than 1 year"),
  choice("1-3", "من 1 إلى 3 سنوات", "1 – 3 years"),
  choice("3-5", "من 3 إلى 5 سنوات", "3 – 5 years"),
  choice("5-10", "من 5 إلى 10 سنوات", "5 – 10 years"),
  choice("10+", "أكثر من 10 سنوات", "More than 10 years"),
];

/** Who from HR is following the candidate up. Names: keep them in step with the backend list. */
export const hrContacts: Choice[] = [
  choice("nada_nader", "أ. ندى نادر", "Ms. Nada Nader"),
  choice("gasser_ayman", "أ. جاسر أيمن", "Mr. Gasser Ayman"),
];

export const yesNo: Choice[] = [
  choice("yes", "نعم", "Yes"),
  choice("no", "لا", "No"),
];

/** What a CV may be, matching the API (PDF or Word, 5 MB). */
export const RESUME_ACCEPT = ".pdf,.doc,.docx";
export const RESUME_MAX_BYTES = 5 * 1024 * 1024;

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

/**
 * Sends one application. `fields` are the form's values (codes, not labels) and `resume` the file.
 * Resolves with the API's message; rejects with the message to show when it refuses.
 */
export async function submitApplication(
  fields: Record<string, string>,
  resume: File,
  locale: Locale,
): Promise<string> {
  if (!API_URL) throw new Error("NEXT_PUBLIC_API_URL is not set");

  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) body.append(key, value);
  body.append("resume", resume);

  // No Accept header beyond JSON and no cookies: the endpoint is public and takes nothing else.
  const res = await fetch(`${API_URL}/careers/apply`, {
    method: "POST",
    headers: { Accept: "application/json", lang: locale },
    body,
  });

  // The API answers a bare JSON string: the message on 200, the reason on an error.
  const answer: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const reason = typeof answer === "string" ? answer : (answer as { message?: string })?.message;
    throw new Error(reason || "");
  }
  const message = (answer as { message?: string })?.message;
  return typeof message === "string" ? message : "";
}
