export const faqLocales = ["en", "id"] as const;

type Locale = (typeof faqLocales)[number];
type LocalizedCopy = Partial<Record<Locale, string>>;

export type FaqFields = {
  question?: LocalizedCopy;
  answer?: LocalizedCopy;
  answerRich?: LocalizedCopy;
  order?: number;
};

export type FaqEntry = FaqFields & {
  id: string;
  draftRevision: string | null;
  publishedRevision: string | null;
};
