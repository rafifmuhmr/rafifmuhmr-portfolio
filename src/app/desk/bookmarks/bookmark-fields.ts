import { bookmarkGroups } from "@/config/bookmarks";

export const bookmarkLocales = ["en", "id"] as const;
export const bookmarkCategories = bookmarkGroups.map(({ category }) => ({
  value: category,
  label: category.charAt(0).toUpperCase() + category.slice(1),
}));

export type BookmarkFields = {
  title?: string;
  href?: string;
  category?: string;
  description?: Partial<Record<(typeof bookmarkLocales)[number], string>>;
  order?: number;
};

export type BookmarkRecord = BookmarkFields & {
  id: string;
  logoUrl?: string;
  draftRevision: string | null;
  publishedRevision: string | null;
};

export function bookmarkValidationError(bookmark: BookmarkFields, publishing: boolean) {
  if (!bookmark.title?.trim() || bookmark.title.length > 200) return "Enter a title up to 200 characters.";
  const url = URL.parse(bookmark.href ?? "");
  if ((publishing || bookmark.href) && (!url || !["http:", "https:"].includes(url.protocol) || (bookmark.href?.length ?? 0) > 2048)) {
    return "Enter an HTTP or HTTPS website URL.";
  }
  if ((publishing || bookmark.category) && !bookmarkCategories.some(({ value }) => value === bookmark.category)) {
    return "Choose a bookmark category.";
  }
  if (!Number.isSafeInteger(bookmark.order) || (bookmark.order ?? 0) < 1) {
    return "Enter a whole number of 1 or higher for display order.";
  }
  if (bookmarkLocales.some((locale) => {
    const value = bookmark.description?.[locale]?.trim() ?? "";
    return value.length > 1000 || (publishing && !value);
  })) return "Enter a description up to 1,000 characters in both languages before publishing.";
}
