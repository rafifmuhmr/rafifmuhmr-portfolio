import { getTranslations } from "next-intl/server";

import { EducationItem } from "@/vendor/chanhdai/features/portfolio/components/education/education-item";

import { getEducation } from "./get-education";

export async function AboutEducation() {
  const t = await getTranslations("AboutDetails");
  const education = await getEducation();

  return (
    <section
      aria-labelledby="education-title"
      className="grid gap-8 py-6 sm:py-8 lg:grid-cols-3 lg:gap-x-6 lg:py-10"
    >
      <header className="space-y-3">
        <h2 id="education-title" className="text-xl font-semibold tracking-tight">
          {t("education")}
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">{t("educationDescription")}</p>
      </header>
      <div className="flex min-w-0 flex-col gap-12 lg:col-span-2">
        {education.length === 0 && (
          <p className="text-sm leading-6 text-muted-foreground">{t("educationEmpty")}</p>
        )}
        {education.map((item) => <EducationItem key={item.id} item={item} />)}
      </div>
    </section>
  );
}
