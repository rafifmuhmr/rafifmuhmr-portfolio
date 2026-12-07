import { getLocale, getTranslations } from "next-intl/server";

import { educationLogo, localEducation } from "@/config/education";
import { educationTag } from "@/lib/education-content";
import type { Education } from "@/vendor/chanhdai/features/portfolio/types/education";

type Localized<T> = Partial<Record<"en" | "id", T>>;
type PublishedEducation = Pick<Education, "id" | "school" | "website" | "logo"> & {
  start: string;
  end: string;
  level: Localized<string>;
  degree?: Localized<string>;
  fieldOfStudy?: Localized<string>;
  description: Localized<string>;
  skills?: Localized<string[]>;
};

export async function getEducation(): Promise<Education[]> {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("AboutDetails")]);
  const language = locale === "id" ? "id" : "en";
  const fallback = localEducation((key) => t(key), (key) => t.raw(key));

  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.NEXT_PUBLIC_SANITY_DATASET) {
    return fallback;
  }

  try {
    const { client } = await import("@/sanity/lib/client");
    const schools = await client.withConfig({ useCdn: false, perspective: "published" }).fetch<PublishedEducation[]>(
      `*[_type == "education"] | order(coalesce(order, 100) asc, _id asc) {
        "id": _id, school, website, "logo": coalesce(logo.asset->url, select(hideDefaultLogo == true => "")),
        start, end, level, degree, fieldOfStudy, description, skills
      }`,
      {},
      { next: { revalidate: 60, tags: [educationTag] } },
    );

    return schools.map(({ id, school, website, logo, start, end, level, degree, fieldOfStudy, description, skills }) => ({
      id,
      school,
      website: website ?? undefined,
      logo: logo ?? educationLogo(id),
      period: { start, end },
      level: level?.[language] ?? level?.en,
      degree: degree?.[language] ?? degree?.en,
      fieldOfStudy: fieldOfStudy?.[language] ?? fieldOfStudy?.en,
      description: description?.[language] ?? description?.en,
      skills: skills?.[language] ?? skills?.en,
    }));
  } catch (error) {
    console.error("Could not load published education from Sanity", error);
    return fallback;
  }
}
