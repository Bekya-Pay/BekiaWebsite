/**
 * The careers page: the form's option lists and the call that sends an application.
 *
 * Every `code` here must exist in the backend's own list
 * (`BekiaBack/src/shared/jobApplication.ts`) — the API stores the code and refuses one it does not
 * know ("Unknown governorate"). The labels are ours: the backend holds only the English one, for
 * the dashboard and the Excel export, and never sees the Arabic.
 *
 * The position is NOT a list: HR asked for a free-text field on 2026-12-21, so the candidate types
 * the job they are applying for and the API stores it as typed.
 */

import type { L, Locale } from "./i18n";

export type Choice = { code: string; label: L };

const choice = (code: string, ar: string, en: string): Choice => ({ code, label: { ar, en } });

/** Egypt's 27 governorates, in the usual official order, with "other" last. */
export const governorates: Choice[] = [
  choice("cairo", "القاهرة", "Cairo"),
  choice("giza", "الجيزة", "Giza"),
  choice("alexandria", "الإسكندرية", "Alexandria"),
  choice("qalyubia", "القليوبية", "Qalyubia"),
  choice("dakahlia", "الدقهلية", "Dakahlia"),
  choice("sharqia", "الشرقية", "Sharqia"),
  choice("gharbia", "الغربية", "Gharbia"),
  choice("monufia", "المنوفية", "Monufia"),
  choice("beheira", "البحيرة", "Beheira"),
  choice("kafr-el-sheikh", "كفر الشيخ", "Kafr El Sheikh"),
  choice("damietta", "دمياط", "Damietta"),
  choice("port-said", "بورسعيد", "Port Said"),
  choice("ismailia", "الإسماعيلية", "Ismailia"),
  choice("suez", "السويس", "Suez"),
  choice("north-sinai", "شمال سيناء", "North Sinai"),
  choice("south-sinai", "جنوب سيناء", "South Sinai"),
  choice("beni-suef", "بني سويف", "Beni Suef"),
  choice("faiyum", "الفيوم", "Faiyum"),
  choice("minya", "المنيا", "Minya"),
  choice("asyut", "أسيوط", "Asyut"),
  choice("sohag", "سوهاج", "Sohag"),
  choice("qena", "قنا", "Qena"),
  choice("luxor", "الأقصر", "Luxor"),
  choice("aswan", "أسوان", "Aswan"),
  choice("red-sea", "البحر الأحمر", "Red Sea"),
  choice("new-valley", "الوادي الجديد", "New Valley"),
  choice("matrouh", "مطروح", "Matrouh"),
  choice("other", "أخرى", "Other"),
];

export const GOVERNORATE_OTHER = "other";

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
