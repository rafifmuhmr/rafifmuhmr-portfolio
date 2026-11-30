import { getTranslations } from "next-intl/server";
import { cache } from "react";

import { site } from "@/config/site";

type Locale = "en" | "id";
type Localized = Record<Locale, string>;
type ProfileCopy = "uiux" | "frontend" | "graphic" | "heading" | "metadataDescription" | "workCta" | "intro" | "journey" | "personal";
type PublishedAbout = {
  profile: Record<ProfileCopy, Localized> & { name: string; photo: string | null } | null;
  approach: {
    heading: Localized;
    description: Localized;
    steps: { id: string; title: Localized; description: Localized }[];
  } | null;
};

const getPublishedAbout = cache(async (): Promise<PublishedAbout | undefined> => {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.NEXT_PUBLIC_SANITY_DATASET) return;

  try {
    const { client } = await import("@/sanity/lib/client");
    return await client.withConfig({ useCdn: false, perspective: "published" }).fetch<PublishedAbout>(
      `{
        "profile": *[_id == "about-profile" && _type == "aboutProfile"][0]{
          name, "photo": photo.asset->url, uiux, frontend, graphic, heading,
          metadataDescription, workCta, intro, journey, personal
        },
        "approach": *[_id == "design-approach" && _type == "designApproach"][0]{
          heading, description, steps[]{"id": _key, title, description}
        }
      }`,
      {},
      { next: { revalidate: 60 } },
    );
  } catch (error) {
    console.error("Could not load published About content from Sanity", error);
  }
});

export async function getAboutContent(locale: Locale) {
  const [t, published] = await Promise.all([
    getTranslations({ locale, namespace: "AboutPage" }),
    getPublishedAbout(),
  ]);
  const profile = published?.profile;
  const approach = published?.approach;
  const copy = (key: Exclude<ProfileCopy, "journey">) => profile?.[key]?.[locale] ?? t(key);

  return {
    name: profile?.name || site.owner,
    photo: profile?.photo ?? "/images/rafifmuhmr-pp.png",
    roles: [copy("uiux"), copy("frontend"), copy("graphic")] as const,
    heading: copy("heading"),
    metadataDescription: copy("metadataDescription"),
    intro: copy("intro"),
    journey: profile?.journey?.[locale] ?? t.raw("journey") as string,
    personal: copy("personal"),
    workCta: copy("workCta"),
    approachHeading: approach?.heading?.[locale] ?? t("designApproach.heading"),
    approachDescription: approach?.description?.[locale] ?? t("designApproach.description"),
    steps: approach?.steps?.length
      ? approach.steps.map(({ id, title, description }) => ({ id, title: title[locale], description: description[locale] }))
      : (["goals", "flow", "states", "handoff"] as const).map((id) => ({
        id, title: t(`designApproach.items.${id}.title`), description: t(`designApproach.items.${id}.description`),
      })),
  };
}
