import { recognitionCategories, recognitionIssueDate } from "@/lib/recognition-content";
import type { RecognitionEntry } from "@/config/recognition";

export type RecognitionFields = Partial<Omit<RecognitionEntry, "id" | "logo" | "category">> & {
  category?: string;
  order?: number;
};
export type RecognitionRecord = RecognitionFields & {
  id: string;
  logoUrl?: string;
  draftRevision: string | null;
  publishedRevision: string | null;
};

export function recognitionValidationError({ title, issuer, category, issued, credentialUrl, order, tags }: RecognitionFields, publish: boolean) {
  if (!title?.trim()) return "Enter a recognition title.";
  if (publish && !issuer?.trim()) return "Enter an issuer before publishing.";
  if (!recognitionCategories.some(({ value }) => value === category)) return "Choose a valid category.";
  if (issued && !recognitionIssueDate.test(issued)) return "Choose a valid issue month.";
  if (credentialUrl && (!URL.canParse(credentialUrl) || !["http:", "https:"].includes(new URL(credentialUrl).protocol))) {
    return "Enter a credential URL starting with https:// or http://.";
  }
  if (!Number.isSafeInteger(order) || (order ?? 0) < 1) return "Enter a whole display order of 1 or higher.";
  if (tags && new Set(tags).size !== tags.length) return "Remove duplicate tags.";
}
