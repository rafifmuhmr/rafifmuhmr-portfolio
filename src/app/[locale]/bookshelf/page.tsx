import { websitePageMetadata } from "@/lib/website-page-metadata";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import type { PendingPageProps } from "@/components/pages/pending-page";
import { site } from "@/config/site";
import { routing } from "@/i18n/routing";

import { BookShelf } from "./book-shelf";

import { getBooks } from "./get-books";

export async function generateMetadata({
  params,
}: PendingPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const [nav, t] = await Promise.all([
    getTranslations({ locale, namespace: "Navigation" }),
    getTranslations({ locale, namespace: "BookshelfPage" }),
  ]);

  return websitePageMetadata("bookshelf", locale, {
    title: nav("bookshelf"),
    description: t("description"),
    alternates: {
      canonical: `${site.url}/${locale}/bookshelf`,
      languages: {
        en: `${site.url}/en/bookshelf`,
        id: `${site.url}/id/bookshelf`,
      },
    },
  });
}

export default async function Page({ params }: PendingPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [nav, t, books] = await Promise.all([
    getTranslations("Navigation"),
    getTranslations("BookshelfPage"),
    getBooks(),
  ]);

  return (
    <main className="w-full px-4 pt-8 pb-16 sm:px-6 sm:pt-12 lg:pt-20">
      <div className="section-gap mx-auto flex max-w-7xl flex-col py-6 sm:py-8 lg:py-10">
        <header className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight">
            {nav("bookshelf")}
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            {t("description")}
          </p>
        </header>

        <BookShelf books={books} locale={locale} />
      </div>
    </main>
  );
}
