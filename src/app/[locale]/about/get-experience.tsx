import { CaseIcon, CodeCircleIcon, LightbulbIcon, SelectionIcon, WindowFrameIcon } from "@solar-icons/react/linear";
import { getLocale, getTranslations } from "next-intl/server";

import { experienceTag } from "@/lib/experience-content";
import { experienceLogos, localExperience } from "@/config/experience";
import type { Experience } from "@/vendor/chanhdai/features/portfolio/types/experiences";

const icons = { business: CaseIcon, code: CodeCircleIcon, idea: LightbulbIcon, design: SelectionIcon, web: WindowFrameIcon };
type RoleIcon = keyof typeof icons;
type Localized<T> = Record<"en" | "id", T>;
type PublishedExperience = Omit<Experience, "positions"> & {
  positions: {
    id: string;
    title: Localized<string>;
    employmentType: Localized<string>;
    description: Localized<string>;
    skills?: Localized<string[]>;
    start: string;
    end?: string | null;
    icon?: RoleIcon;
  }[];
};

function renderIcon(icon?: RoleIcon) {
  const Icon = icon ? icons[icon] ?? CaseIcon : CaseIcon;
  return <Icon className="size-4" />;
}

export async function getExperience(): Promise<Experience[]> {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("AboutDetails")]);
  const language = locale === "id" ? "id" : "en";
  const fallback = localExperience((key) => t(key), (key) => t.raw(key));

  if (process.env.NEXT_PUBLIC_SANITY_PROJECT_ID && process.env.NEXT_PUBLIC_SANITY_DATASET) {
    try {
      const { client } = await import("@/sanity/lib/client");
      const companies = await client.withConfig({ useCdn: false, perspective: "published" }).fetch<PublishedExperience[]>(
        `*[_type == "experience"] | order(coalesce(order, 100) asc, _id asc) {
          "id": _id, companyName, companyWebsite, location, isCurrentEmployer,
          "companyLogo": coalesce(logo.asset->url, select(hideDefaultLogo == true => "")), "companyLogoDark": coalesce(logoDark.asset->url, select(hideDefaultLogoDark == true => "")),
          positions[]{"id": _key, title, employmentType, description, skills, start, end, icon}
        }`,
        {},
        { next: { revalidate: 60, tags: [experienceTag] } },
      );
      return companies.map(({ positions, companyLogo, companyLogoDark, ...company }) => {
        const logos = experienceLogos(company.id.replace(/^experience-/, ""), companyLogo, companyLogoDark);
        return {
          ...company,
          companyLogo: logos.light,
          companyLogoDark: logos.dark,
          positions: positions.map(({ id, start, end, title, employmentType, description, skills, icon }) => ({
            id, title: title[language], employmentType: employmentType[language],
            description: description[language], skills: skills?.[language],
            employmentPeriod: { start, end: end || undefined }, icon: renderIcon(icon),
          })),
        };
      });
    } catch (error) {
      console.error("Could not load published experience from Sanity", error);
    }
  }

  return fallback.map(({ positions, ...company }) => ({
    ...company,
    positions: positions.map(({ icon, ...position }) => ({ ...position, icon: renderIcon(icon) })),
  }));
}
