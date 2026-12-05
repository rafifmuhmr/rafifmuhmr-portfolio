import { getTranslations } from "next-intl/server";
import { cache } from "react";

import { biographyToEditor, readBiographyDocument, type Biography, type FullBiography } from "@/lib/about-biography";
import { designApproachId, designApproachTag, type ApproachCopy } from "@/lib/design-approach";
import { site } from "@/config/site";
import { getRoleOrder, type AboutRole, type RoleOrder } from "@/lib/about-roles";

type Locale = "en" | "id";
type Localized = Record<Locale, string>;
type ProfileCopy = "uiux" | "frontend" | "graphic" | "heading" | "metadataDescription" | "workCta" | "intro" | "journey" | "personal";
type PublishedAbout = {
  profile: Record<ProfileCopy, Localized> & { name: string; fullBiography?: FullBiography | null; biography?: Biography | null; roles?: AboutRole[] | null; roleOrder?: RoleOrder | null } | null;
  approach: {
    heading: Localized;
    description: Localized;
    steps: { id: string; title: Localized; description: Localized; descriptionRich?: ApproachCopy }[];
  } | null;
};

const getPublishedAbout = cache(async (): Promise<PublishedAbout | undefined> => {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.NEXT_PUBLIC_SANITY_DATASET) return;

  try {
    const { client } = await import("@/sanity/lib/client");
    return await client.withConfig({ useCdn: false, perspective: "published" }).fetch<PublishedAbout>(
      `{
        "profile": *[_id == "about-profile" && _type == "aboutProfile"][0]{
          name, roles, roleOrder, uiux, frontend, graphic, heading,
          metadataDescription, workCta, fullBiography, biography, intro, journey, personal
        },
        "approach": *[_id == $approachId && _type == "designApproach"][0]{
          heading, description, steps[]{"id": _key, title, description, descriptionRich}
        }
      }`,
      { approachId: designApproachId },
      { next: { revalidate: 60, tags: [designApproachTag] } },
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
  const roles = profile?.roles?.length
    ? profile.roles.map((role) => role[locale])
    : getRoleOrder(profile?.roleOrder).map((role) => copy(role));

  return {
    name: profile?.name || site.owner,
    roles,
    heading: copy("heading"),
    metadataDescription: copy("metadataDescription"),
    fullBiography: [readBiographyDocument(profile?.fullBiography?.intro?.[locale]), readBiographyDocument(profile?.fullBiography?.journey?.[locale]), readBiographyDocument(profile?.fullBiography?.personal?.[locale])],
    intro: biographyToEditor(profile?.biography?.intro?.[locale], copy("intro")),
    journey: biographyToEditor(profile?.biography?.journey?.[locale], profile?.journey?.[locale] ?? t.raw("journey") as string),
    personal: biographyToEditor(profile?.biography?.personal?.[locale], copy("personal")),
    workCta: copy("workCta"),
    approachHeading: approach?.heading?.[locale] ?? t("designApproach.heading"),
    approachDescription: approach?.description?.[locale] ?? t("designApproach.description"),
    steps: approach?.steps?.length
      ? approach.steps.map(({ id, title, description, descriptionRich }) => ({
          id, title: title[locale], description: description[locale], descriptionRich: descriptionRich?.[locale],
        }))
      : (["goals", "flow", "states", "handoff"] as const).map((id) => ({
        id, title: t(`designApproach.items.${id}.title`), description: t(`designApproach.items.${id}.description`), descriptionRich: undefined,
      })),
  };
}
