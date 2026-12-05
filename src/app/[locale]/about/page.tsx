import { RichTextCopy } from "@/components/rich-text-copy";
import { websitePageMetadata } from "@/lib/website-page-metadata";
import type { Metadata } from "next";
import { ProfilePhoto } from "@/components/profile-photo";
import { getProfilePhoto } from "@/lib/profile-photo";
import { notFound } from "next/navigation";
import { ArrowRightIcon, HandShakeIcon } from "@solar-icons/react/linear";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buttonVariants } from "@/components/ui/button";
import { IconTile } from "@/components/ui/icon-tile";
import { FullBiographyPreview } from "@/components/full-biography-preview";
import { AboutBiographyText } from "@/components/about-biography-text";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { AboutRecognition } from "./about-recognition";
import { AboutEducation } from "./about-education";
import { AboutExperience } from "./about-experience";
import { ApproachSteps } from "./approach-steps";
import { RotatingRoles } from "./rotating-roles";

import { getAboutContent } from "./get-about-content";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const about = await getAboutContent(locale);
  return websitePageMetadata("about", locale, {
    title: about.heading,
    description: about.metadataDescription,
    alternates: {
      canonical: `/${locale}/about`,
      languages: { en: "/en/about", id: "/id/about", "x-default": "/en/about" },
    },
  });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [about, nav, photo] = await Promise.all([
    getAboutContent(locale),
    getTranslations("Navigation"),
    getProfilePhoto(),
  ]);

  return (
    <main className="w-full px-4 pt-8 pb-16 sm:px-6 sm:pt-12 lg:pt-20">
      <div className="mx-auto flex w-full max-w-7xl flex-col section-gap">
        <div className="grid gap-8 py-6 sm:py-8 lg:grid-cols-3 lg:gap-x-6 lg:py-10">
          <header className="space-y-5">
            <IconTile className="size-16 rounded-[12px] p-1 sm:size-19">
              <ProfilePhoto key={photo} src={photo} />
            </IconTile>
            <h1 className="max-w-md text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              {about.name}
            </h1>
            <RotatingRoles roles={about.roles} />
          </header>

          <section aria-labelledby="about-page-title" className="min-w-0 space-y-6 lg:col-span-2">
            <h2 id="about-page-title" className="text-xl font-semibold tracking-tight">{about.heading}</h2>
            <div className="space-y-5 text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8">
              {about.fullBiography[0] ? <FullBiographyPreview document={about.fullBiography[0]} /> : <AboutBiographyText document={about.intro} />}
              {about.fullBiography[1] ? <FullBiographyPreview document={about.fullBiography[1]} /> : <AboutBiographyText document={about.journey} />}
              {about.fullBiography[2] ? <FullBiographyPreview document={about.fullBiography[2]} /> : <AboutBiographyText document={about.personal} />}
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/contact" className={cn(buttonVariants({ size: "lg" }), "gap-2 px-4")}>
                <HandShakeIcon size={16} className="shrink-0" aria-hidden="true" />
                {nav("cta")}
              </Link>
              <Link href="/work" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "gap-2 px-4")}>
                {about.workCta}
                <ArrowRightIcon size={16} aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>
        <section data-design-approach aria-labelledby="design-approach-title" className="grid gap-8 py-6 sm:py-8 lg:grid-cols-3 lg:gap-x-6 lg:py-10">
          <ApproachSteps
            total={about.steps.length}
            heading={
              <header className="space-y-3 lg:col-start-1 lg:row-start-1">
                <h2 id="design-approach-title" className="text-xl font-semibold tracking-tight">{about.approachHeading}</h2>
                <p className="text-sm leading-6 text-muted-foreground">{about.approachDescription}</p>
              </header>
            }
          >
            {about.steps.map((item, index) => (
              <li key={item.id} className="grid min-w-0 gap-4">
                <div aria-hidden="true" className="flex items-baseline gap-2 tabular-nums lg:hidden">
                  <span className="text-2xl font-medium tracking-tight">{String(index + 1).padStart(2, "0")}</span>
                  <span className="text-xs text-muted-foreground">/{String(about.steps.length).padStart(2, "0")}</span>
                </div>
                <div className="min-w-0 space-y-4">
                  <h3 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl lg:leading-10 lg:text-4xl lg:motion-safe:snap-start">
                    {item.title}
                  </h3>
                  <RichTextCopy document={item.descriptionRich} text={item.description}
                    className="text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8" />
                </div>
              </li>
            ))}
          </ApproachSteps>
        </section>
        <AboutExperience />
        <AboutEducation />
        <AboutRecognition />
      </div>
    </main>
  );
}
