export const serviceLocales = ["en", "id"] as const;
export const serviceIcons = [{ value: "design", label: "Design" }, { value: "code", label: "Code" }] as const;

type Locale = (typeof serviceLocales)[number];
type Localized<T> = Partial<Record<Locale, T>>;

export type ServiceFields = {
  title?: Localized<string>;
  description?: Localized<string>;
  descriptionRich?: Localized<string>;
  deliverables?: Localized<string[]>;
  icon?: (typeof serviceIcons)[number]["value"];
  showDesignExamples?: boolean;
  order?: number;
};

export type ServiceEntry = ServiceFields & {
  id: string;
  draftRevision: string | null;
  publishedRevision: string | null;
};
