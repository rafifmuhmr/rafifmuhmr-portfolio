import { RichTextCopy } from "@/components/rich-text-copy";
import { websitePageMetadata } from "@/lib/website-page-metadata";
import { CodeCircleIcon, HandShakeIcon, SelectionIcon } from "@solar-icons/react/linear";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { ProjectCard } from "@/components/home/project-card";
import { buttonVariants } from "@/components/ui/button";
import { site } from "@/config/site";
import { getServices } from "@/lib/get-service-content";
import { getWorkProjects } from "@/lib/get-work-projects";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { IconTile } from "@/vendor/chanhdai/components/ui/icon-tile";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const [nav, t] = await Promise.all([
    getTranslations({ locale, namespace: "Navigation" }),
    getTranslations({ locale, namespace: "ServicesPage" }),
  ]);

  return websitePageMetadata("services", locale, {
    title: nav("services"),
    description: t("description"),
    alternates: { canonical: `${site.url}/${locale}/services`, languages: { en: `${site.url}/en/services`, id: `${site.url}/id/services` } },
  });
}

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [nav, t, work, services, projects] = await Promise.all([
    getTranslations("Navigation"),
    getTranslations("ServicesPage"),
    getTranslations("SelectedWork"),
    getServices(),
    getWorkProjects(),
  ]);

  const designExamples = projects.filter(({ slug }) => slug === "pulseco" || slug === "payra");

  return (
    <main className="w-full px-4 pt-8 pb-16 sm:px-6 sm:pt-12 lg:pt-20">
      <div className="section-gap mx-auto flex max-w-7xl flex-col py-6 sm:py-8 lg:py-10">
        <header className="max-w-2xl space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight">{nav("services")}</h1>
          <p className="text-sm leading-6 text-muted-foreground">{t("description")}</p>
        </header>

        <div className="divide-y divide-border border-y border-border">
          {services.map(({ id, title, description, descriptionRich, deliverables, icon, showDesignExamples }) => {
            const Icon = icon === "code" ? CodeCircleIcon : SelectionIcon;
            return (
              <section
                key={id}
                aria-labelledby={`service-${id}-title`}
                className="grid gap-6 py-8 sm:py-10 lg:grid-cols-3 lg:py-12"
              >
                <header className="grid grid-cols-[auto_minmax(0,1fr)] content-start items-center gap-3">
                  <IconTile aria-hidden><Icon className="size-4" /></IconTile>
                  <h2 id={`service-${id}-title`} className="text-xl font-semibold tracking-tight">
                    {title}
                  </h2>
                  <div className="typeset-description col-start-2">
                    <ul>
                      {deliverables.map((deliverable) => (
                        <li key={deliverable}>{deliverable}</li>
                      ))}
                    </ul>
                  </div>
                </header>

                <div className="min-w-0 space-y-6 lg:col-span-2">
                  <RichTextCopy document={descriptionRich} text={description} className="text-base leading-7 text-muted-foreground" />
                  {showDesignExamples && designExamples.length > 0 && (
                    <ul className="grid gap-6 sm:grid-cols-2">
                      {designExamples.map((project) => (
                        <ProjectCard key={project.slug} project={project} language={locale} coverPending={work("coverPending")} />
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        <section aria-labelledby="services-pricing-title" className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <h2 id="services-pricing-title" className="text-xl font-semibold tracking-tight">{t("pricing.title")}</h2>
            <p className="text-sm leading-6 text-muted-foreground">{t("pricing.description")}</p>
          </div>
          <Link href="/contact" className={buttonVariants({ size: "lg" })}>
            <HandShakeIcon size={16} className="shrink-0" aria-hidden />
            {nav("cta")}
          </Link>
        </section>
      </div>
    </main>
  );
}
