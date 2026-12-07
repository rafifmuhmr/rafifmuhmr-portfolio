import { contact } from "./contact";
import { location } from "./location";

const logos: Record<string, { light: string; dark?: string }> = {
  micholabs: { light: "/micholabs-logo-light.svg", dark: "/micholabs-logo-dark.svg" },
  "official-pavo": { light: "/officialpavo-logo.png" },
  mudapedia: { light: "/mudapedia-logo.png" },
};

export function experienceLogos(id: string, light?: string | null, dark?: string | null) {
  const fallback = Object.hasOwn(logos, id) ? logos[id] : undefined;
  // An empty stored URL suppresses the corresponding local fallback.
  return {
    light: (light ?? fallback?.light ?? dark) || undefined,
    dark: (dark ?? (light ? undefined : fallback?.dark)) || undefined,
  };
}

export function localExperience(t: (key: string) => string, skills: (key: string) => string[]) {
  return [
    {
      id: "micholabs",
      companyName: contact.company,
      companyLogo: logos.micholabs.light,
      companyLogoDark: logos.micholabs.dark,
      companyWebsite: contact.companyUrl,
      location: location.address,
      isCurrentEmployer: true,
      positions: [
        {
          id: "micholabs-co-founder",
          title: t("micholabsCoFounder"),
          employmentPeriod: { start: "09.2025" },
          employmentType: t("fullTime"),
          description: t("micholabsCoFounderDescription"),
          icon: "idea",
          skills: skills("micholabsCoFounderSkills"),
        },
        {
          id: "micholabs-uiux",
          title: t("micholabsRole"),
          employmentPeriod: { start: "09.2025" },
          employmentType: t("fullTime"),
          description: t("micholabsDescription"),
          icon: "design",
          skills: skills("micholabsDesignSkills"),
        },
      ],
    },
    {
      id: "official-pavo",
      companyName: "Official Pavo",
      companyWebsite: "https://pavocoin.xyz/",
      companyLogo: logos["official-pavo"].light,
      location: location.address,
      positions: [
        {
          id: "official-pavo-founder",
          title: t("officialPavoFounderTitle"),
          employmentPeriod: { start: "07.2024", end: "12.2024" },
          employmentType: t("partTime"),
          description: t("officialPavoFounderDescription"),
          icon: "idea",
          skills: skills("officialPavoFounderSkills"),
        },
        {
          id: "official-pavo-ceo",
          title: t("officialPavoCeoTitle"),
          employmentPeriod: { start: "07.2024", end: "12.2024" },
          employmentType: t("partTime"),
          description: t("officialPavoCeoDescription"),
          icon: "business",
          skills: skills("officialPavoCeoSkills"),
        },
        {
          id: "official-pavo-graphic-designer",
          title: t("officialPavoGraphicTitle"),
          employmentPeriod: { start: "07.2024", end: "12.2024" },
          employmentType: t("partTime"),
          description: t("officialPavoGraphicDescription"),
          icon: "design",
          skills: skills("officialPavoGraphicSkills"),
        },
      ],
    },
    {
      id: "mudapedia",
      companyName: "Mudapedia Digital Indonesia",
      companyLogo: logos.mudapedia.light,
      companyWebsite: "https://mudapediadigitalindonesia.com/",
      location: location.address,
      positions: [
        {
          id: "mudapedia-founder",
          title: t("mudapediaFounderTitle"),
          employmentPeriod: { start: "12.2023", end: "09.2025" },
          employmentType: t("fullTime"),
          description: t("mudapediaFounderDescription"),
          icon: "idea",
          skills: skills("mudapediaFounderSkills"),
        },
        {
          id: "mudapedia-coo",
          title: t("mudapediaCooTitle"),
          employmentPeriod: { start: "01.2025", end: "09.2025" },
          employmentType: t("fullTime"),
          description: t("mudapediaCooDescription"),
          icon: "business",
          skills: skills("mudapediaCooSkills"),
        },
        {
          id: "mudapedia-frontend",
          title: t("mudapediaFrontendTitle"),
          employmentPeriod: { start: "12.2023", end: "09.2025" },
          employmentType: t("fullTime"),
          description: t("mudapediaFrontendDescription"),
          icon: "code",
          skills: skills("mudapediaFrontendSkills"),
        },
        {
          id: "mudapedia-wordpress",
          title: "WordPress Developer",
          employmentPeriod: { start: "07.2024", end: "12.2025" },
          employmentType: t("fullTime"),
          description: t("mudapediaWordpressDescription"),
          icon: "web",
          skills: skills("mudapediaWordpressSkills"),
        },
        {
          id: "mudapedia-graphic",
          title: t("mudapediaGraphicTitle"),
          employmentPeriod: { start: "04.2025", end: "07.2025" },
          employmentType: t("fullTime"),
          description: t("mudapediaGraphicDescription"),
          icon: "design",
          skills: skills("mudapediaGraphicSkills"),
        },
      ],
    },
  ] as const;
}
