export const bookLocales = ["en", "id"] as const;

export type BookFields = {
  title?: string;
  author?: string;
  slug?: { current?: string };
  href?: string;
  category?: string;
  description?: Partial<Record<(typeof bookLocales)[number], string>>;
  shelfOrder?: number;
  widthMm?: number;
  heightMm?: number;
  gramediaRating?: number;
  editorialRating?: number;
  cover?: { asset?: { _ref?: string } };
};

export type BookRecord = BookFields & {
  id: string;
  coverUrl?: string;
  draftRevision: string | null;
  publishedRevision: string | null;
};

export function bookValidationError(book: BookFields, publishing: boolean) {
  if (!book.title?.trim() || book.title.length > 200) return "Enter a title up to 200 characters.";
  const slug = book.slug?.current ?? "";
  if ((publishing || slug) && (slug.length > 160 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))) return "Enter a valid slug.";
  if ((publishing && !book.author?.trim()) || (book.author?.length ?? 0) > 200) return "Enter an author up to 200 characters.";
  if ((book.category?.length ?? 0) > 100) return "Enter a category up to 100 characters.";
  if (book.href) {
    const url = URL.parse(book.href);
    if (book.href.length > 2048 || !url || !["http:", "https:"].includes(url.protocol)) return "Enter an HTTP or HTTPS shop URL.";
  }
  if (book.shelfOrder !== undefined && (!Number.isSafeInteger(book.shelfOrder) || book.shelfOrder < 1)) return "Enter a shelf order of 1 or higher.";
  if ([book.widthMm, book.heightMm].some((value) => value !== undefined && (!Number.isFinite(value) || value <= 0))) return "Enter positive dimensions.";
  if ([book.gramediaRating, book.editorialRating].some((value) => value !== undefined && (!Number.isFinite(value) || value < 0 || value > 5))) return "Enter ratings between 0 and 5.";
  if (bookLocales.some((locale) => {
    const value = book.description?.[locale]?.trim() ?? "";
    return value.length > 2000 || (publishing && !value);
  })) return "Enter descriptions up to 2,000 characters in both languages before publishing.";
}
