import { getLocale, getTranslations } from "next-intl/server";

import { faqTopics, serviceIds } from "@/config/service-content";

type Localized<T> = Record<"en" | "id", T>;
type Service = {
  id: string;
  title: string;
  description: string;
  descriptionRich?: string;
  deliverables: string[];
  icon: "code" | "design";
  showDesignExamples: boolean;
};
type Faq = { question: string; answer: string; answerRich?: string };

export const faqTag = "published-faqs";
export const servicesTag = "published-services";

async function getPublished<T>(query: string, tags: string[] = []): Promise<T[] | undefined> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.NEXT_PUBLIC_SANITY_DATASET) return;

  try {
    const { client } = await import("@/sanity/lib/client");
    return await client.withConfig({ useCdn: false, perspective: "published" }).fetch<T[]>(
      query,
      {},
      { next: { revalidate: 60, tags } },
    );
  } catch (error) {
    console.error("Could not load service or FAQ content from Sanity", error);
  }
}

export async function getServices(): Promise<Service[]> {
  type PublishedService = Omit<Service, "title" | "description" | "descriptionRich" | "deliverables"> & {
    title: Localized<string>;
    description: Localized<string>;
    descriptionRich?: Partial<Localized<string>>;
    deliverables: Localized<string[]>;
  };
  const [locale, entries] = await Promise.all([
    getLocale(),
    getPublished<PublishedService>(`*[_type == "service"] | order(coalesce(order, 100), _id) {
      "id": _id, title, description, descriptionRich, deliverables, icon, showDesignExamples
    }`, [servicesTag]),
  ]);
  const language = locale === "id" ? "id" : "en";
  if (entries) return entries.map((entry) => ({
    ...entry,
    title: entry.title[language],
    description: entry.description[language],
    descriptionRich: entry.descriptionRich?.[language],
    deliverables: entry.deliverables[language],
  }));

  const t = await getTranslations("ServicesPage");
  return serviceIds.map((id) => ({
    id,
    title: t(`${id}.title`),
    description: t(`${id}.description`),
    deliverables: t.raw(`${id}.deliverables`),
    icon: id === "frontend" ? "code" : "design",
    showDesignExamples: id === "uiux",
  }));
}

export async function getFaq(): Promise<Faq[]> {
  const [locale, entries] = await Promise.all([
    getLocale(),
    getPublished<LocalizedFaq>(`*[_type == "faq"] | order(coalesce(order, 100), _id) {question, answer, answerRich}`, [faqTag]),
  ]);
  const language = locale === "id" ? "id" : "en";
  if (entries) return entries.map(({ question, answer, answerRich }) => ({
    question: question[language], answer: answer[language], answerRich: answerRich?.[language],
  }));

  const t = await getTranslations("HomeFaq");
  return faqTopics.map((topic) => ({
    question: t(`items.${topic}.question`),
    answer: t(`items.${topic}.answer`),
  }));
}

type LocalizedFaq = { question: Localized<string>; answer: Localized<string>; answerRich?: Partial<Localized<string>> };
