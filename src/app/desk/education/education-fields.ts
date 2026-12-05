import { experienceMonth } from "@/lib/experience-content";

export const educationLocales = ["en", "id"] as const;
export const educationCopy = [
  { key: "level", label: "Education level" },
  { key: "degree", label: "Degree" },
  { key: "fieldOfStudy", label: "Field of study" },
] as const;

type Localized<T = string> = Partial<Record<(typeof educationLocales)[number], T>>;
export type EducationFields = {
  school?: string;
  website?: string;
  order?: number;
  start?: string;
  end?: string;
  level?: Localized;
  degree?: Localized;
  fieldOfStudy?: Localized;
  description?: Localized;
  skills?: Localized<string[]>;
};
export type EducationEntry = EducationFields & {
  id: string;
  logoUrl?: string;
  draftRevision: string | null;
  publishedRevision: string | null;
};

export function educationValidationError({ school, website, order, start, end, level, description }: EducationFields, publish: boolean) {
  if (!school?.trim()) return "Enter a school name.";
  if (!Number.isSafeInteger(order) || (order ?? 0) < 1) return "Enter a whole display order of 1 or higher.";
  if (website && (!URL.canParse(website) || !["http:", "https:"].includes(new URL(website).protocol))) {
    return "Enter a school website starting with https:// or http://.";
  }
  if (((publish || start) && !experienceMonth.test(start ?? "")) ||
      ((publish || end) && !experienceMonth.test(end ?? ""))) {
    return "Choose valid start and end months before publishing.";
  }
  if (start && end && end.slice(3) + end.slice(0, 2) < start.slice(3) + start.slice(0, 2)) {
    return "The end date must be on or after the start date.";
  }
  if (publish && educationLocales.some((locale) => !level?.[locale]?.trim() || !description?.[locale]?.trim())) {
    return "Enter the education level and description in English and Indonesian.";
  }
}
