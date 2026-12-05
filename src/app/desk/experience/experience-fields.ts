import { experienceIcons } from "@/config/experience-icons";
import { experienceMonth } from "@/lib/experience-content";

export const experienceLocales = ["en", "id"] as const;
export const logoFields = [{ key: "logo", label: "Company logo" }, { key: "logoDark", label: "Dark mode logo" }] as const;
export const logoTypes = ["image/jpeg", "image/png", "image/webp"];
export const logoByteLimit = 4 * 1024 * 1024;
export const positionCopy = [
  { key: "title", label: "Role title" },
  { key: "employmentType", label: "Employment type" },
  { key: "description", label: "Description" },
] as const;

type Locale = (typeof experienceLocales)[number];
type Copy<T = string> = Partial<Record<Locale, T>>;
export type LogoKey = (typeof logoFields)[number]["key"];
export type Position = {
  _key: string;
  title?: Copy;
  employmentType?: Copy;
  description?: Copy;
  skills?: Copy<string[]>;
  start?: string;
  end?: string;
  icon?: string;
};
export type ExperienceFields = {
  companyName?: string;
  companyWebsite?: string;
  location?: string;
  isCurrentEmployer?: boolean;
  order?: number;
  positions?: Position[];
};
export type ExperienceEntry = ExperienceFields & {
  id: string;
  draftRevision: string | null;
  publishedRevision: string | null;
  logoUrl?: string;
  logoDarkUrl?: string;
};

const hasText = (text: unknown) => typeof text === "string" && Boolean(text.trim());

export function experienceValidationError(experience: ExperienceFields, publish: boolean) {
  if (!hasText(experience.companyName)) return "Enter a company name.";
  if (!Number.isSafeInteger(experience.order) || (experience.order ?? 0) < 1) return "Enter a whole display order of 1 or higher.";
  const website = experience.companyWebsite;
  if (website && (!URL.canParse(website) || !["http:", "https:"].includes(new URL(website).protocol))) {
    return "Enter a company website starting with https:// or http://.";
  }
  const positions = experience.positions ?? [];
  if (publish && !positions.length) return "Add at least one position before publishing.";
  for (const [index, position] of positions.entries()) {
    const { start, end, icon } = position;
    if (((publish || start) && !experienceMonth.test(start ?? "")) || (end && !experienceMonth.test(end))) {
      return `Check the dates for position ${index + 1}. Use MM.YYYY.`;
    }
    if (start && end && end.slice(3) + end.slice(0, 2) < start.slice(3) + start.slice(0, 2)) {
      return `The end date for position ${index + 1} must be on or after its start date.`;
    }
    if (icon && !experienceIcons.some(({ value }) => value === icon)) return `Choose a valid icon for position ${index + 1}.`;
    if (publish && experienceLocales.some((locale) => positionCopy.some(({ key }) => !hasText(position[key]?.[locale])))) {
      return `Complete the title, employment type, and description in both languages for position ${index + 1}.`;
    }
  }
}
