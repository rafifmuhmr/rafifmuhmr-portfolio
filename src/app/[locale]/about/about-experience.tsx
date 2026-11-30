import { getTranslations } from "next-intl/server";

import { ExperienceList } from "@/vendor/chanhdai/features/portfolio/components/experiences";

import { getExperience } from "./get-experience";

export async function AboutExperience() {
  const t = await getTranslations("AboutDetails");
  const experiences = await getExperience();

  return (
    <section
      aria-labelledby="experience-title"
      className="grid gap-8 py-6 sm:py-8 lg:grid-cols-3 lg:gap-x-6 lg:py-10"
    >
      <header className="space-y-3">
        <h2 id="experience-title" className="text-xl font-semibold tracking-tight">
          {t("experience")}
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">{t("experienceDescription")}</p>
      </header>
      <div className="flex min-w-0 flex-col gap-12 lg:col-span-2">
        <ExperienceList experiences={experiences} />
      </div>
    </section>
  );
}
