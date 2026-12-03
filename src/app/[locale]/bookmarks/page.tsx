import { websitePageMetadata } from "@/lib/website-page-metadata";
import Image from "next/image";
import GoogleFontsIcon from "@thesvg/react/google-fonts";
import BrandfetchIcon from "@thesvg/react/brandfetch";
import MdnIcon from "@thesvg/react/mdn-web-docs";
import MagicUiIcon from "@thesvg/react/magic-ui";
import CodePenIcon from "@thesvg/react/codepen";
import AwwwardsIcon from "@thesvg/react/awwwards";
import TheSvgIcon from "@thesvg/react/thesvg";
import BehanceIcon from "@thesvg/react/behance";
import DribbbleIcon from "@thesvg/react/dribbble";
import PinterestIcon from "@thesvg/react/pinterest";
import { ArrowRightUpIcon, LinkIcon } from "@solar-icons/react/linear";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { StackIcon } from "@/components/home/stack-icon";
import type { PendingPageProps } from "@/components/pages/pending-page";
import { site } from "@/config/site";
import { routing } from "@/i18n/routing";
import { getBookmarkGroups } from "./get-bookmarks";

import { BookmarkList } from "./bookmark-list";
import { RemoteBookmarkIcon } from "./remote-bookmark-icon";

const brandIcons: Partial<Record<string, React.ComponentType<{ className?: string }>>> = {
  behance: BehanceIcon,
  pinterest: PinterestIcon,
  thesvg: ({ className }) => <TheSvgIcon variant="default" stroke="currentColor" className={className} />,
  googlefonts: GoogleFontsIcon,
  brandfetch: BrandfetchIcon,
  mdn: ({ className }) => <MdnIcon variant="mono" className={className} />,
  magicui: MagicUiIcon,
  codepen: CodePenIcon,
};

export async function generateMetadata(props: PendingPageProps) {
  const { locale } = await props.params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const nav = await getTranslations({ locale, namespace: "Navigation" });
  return websitePageMetadata("bookmarks", locale, {
    title: nav("bookmarks"),
    alternates: { canonical: `${site.url}/${locale}/bookmarks`, languages: { en: `${site.url}/en/bookmarks`, id: `${site.url}/id/bookmarks` } },
  });
}

export default async function BookmarksPage({ params }: PendingPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [nav, t, groups] = await Promise.all([
    getTranslations("Navigation"),
    getTranslations("BookmarksPage"),
    getBookmarkGroups(locale),
  ]);

  const clientId = process.env.BRANDFETCH_CLIENT_ID?.trim();

  return (
    <main className="w-full px-4 pt-8 pb-16 sm:px-6 sm:pt-12 lg:pt-20">
      <div className="section-gap mx-auto flex max-w-7xl flex-col py-6 sm:py-8 lg:py-10">
        <header className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight">{nav("bookmarks")}</h1>
          <p className="text-sm leading-6 text-muted-foreground">{t("description")}</p>
        </header>

        <div className="divide-y divide-border border-y border-border">
          {groups.map(({ category, items }) => (
            <section key={category} aria-labelledby={`bookmarks-${category}`} className="grid gap-4 py-6 lg:grid-cols-3 lg:gap-6 lg:py-8">
              <h2 id={`bookmarks-${category}`} className="text-xl font-semibold tracking-tight">
                {t(`categories.${category}`)}{" "}
                <sup className="ml-0.5 text-xs font-medium tracking-normal text-muted-foreground">
                  ({items.length})
                </sup>
              </h2>
              <BookmarkList
                id={`bookmarks-${category}-list`}
                showMore={t("showMore")}
                showLess={t("showLess")}
                items={items.map((item) => {
                  const BrandIcon = brandIcons[item.id];
                  const domain = new URL(item.href).hostname.replace(/^www\./, "");
                  const logoUrl = clientId && `https://cdn.brandfetch.io/${domain}/h/40/w/40/fallback/404/icon?c=${encodeURIComponent(clientId)}`;

                  return (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group group/stack flex w-fit max-w-full flex-col gap-1 rounded-sm text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        <span className="flex items-center gap-2 font-medium">
                          <span className="grid size-5 shrink-0 place-items-center text-muted-foreground [&>span]:size-full" aria-hidden>
                            {item.uploadedLogo ? (
                              <Image
                                src={item.uploadedLogo}
                                alt=""
                                width={20}
                                height={20}
                                className="size-5 object-contain grayscale transition-[filter] group-hover:grayscale-0 group-focus-visible:grayscale-0 motion-reduce:transition-none"
                              />
                            ) : category === "inspiration" && item.logo ? (
                              <>
                                <span
                                  className={`col-start-1 row-start-1 size-5 bg-current mask-contain mask-center mask-no-repeat transition-[color,opacity] motion-reduce:transition-none ${item.monochrome
                                    ? "group-hover:text-foreground group-focus-visible:text-foreground"
                                    : "group-hover:opacity-0 group-focus-visible:opacity-0"}`}
                                  style={{ maskImage: `url("${item.logo}")` }}
                                />
                                {!(item.monochrome) && (
                                  <Image
                                    src={item.logo}
                                    alt=""
                                    width={20}
                                    height={20}
                                    unoptimized
                                    className="col-start-1 row-start-1 size-5 object-contain opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
                                  />
                                )}
                              </>
                            ) : item.logo ? (
                              (item.lightLogo
                                ? [{ src: item.lightLogo, visibility: "dark:hidden" }, { src: item.logo, visibility: "hidden dark:block" }]
                                : item.idleLogo
                                  ? [
                                    { src: item.idleLogo, visibility: "col-start-1 row-start-1 group-hover:opacity-0 group-focus-visible:opacity-0" },
                                    { src: item.logo, visibility: "col-start-1 row-start-1 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" },
                                  ]
                                  : [{ src: item.logo, visibility: "" }]
                              ).map(({ src, visibility }) => (
                                <Image
                                  key={src}
                                  src={src}
                                  alt=""
                                  width={20}
                                  height={20}
                                  unoptimized
                                  className={`${visibility} ${item.monochrome
                                    ? `size-5 object-contain opacity-60 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none ${item.id === "tailark" ? "dark:invert" : "invert dark:invert-0"}`
                                    : `size-5 object-contain grayscale transition-[filter,opacity] group-hover:grayscale-0 group-focus-visible:grayscale-0 motion-reduce:transition-none ${item.id === "uicolors" || item.id === "ui8" ? "opacity-60 group-hover:opacity-100 group-focus-visible:opacity-100" : ""}`}`}
                                />
                              ))
                            ) : item.id === "awwwards" ? (
                              <AwwwardsIcon
                                variant="mono"
                                className="size-5 transition-colors group-hover:text-foreground group-focus-visible:text-foreground motion-reduce:transition-none"
                              />
                            ) : item.id === "dribbble" ? (
                              <>
                                <DribbbleIcon variant="mono" className="col-start-1 row-start-1 size-5 transition-opacity group-hover:opacity-0 group-focus-visible:opacity-0 motion-reduce:transition-none" />
                                <DribbbleIcon className="col-start-1 row-start-1 size-5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none" />
                              </>
                            ) : BrandIcon && (item.id === "behance" || item.id === "pinterest") ? (
                              <>
                                <BrandIcon className="col-start-1 row-start-1 size-5 fill-current transition-opacity group-hover:opacity-0 group-focus-visible:opacity-0 motion-reduce:transition-none [&_path]:fill-current" />
                                <BrandIcon className="col-start-1 row-start-1 size-5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none" />
                              </>
                            ) : BrandIcon ? (
                              <BrandIcon className="size-5 grayscale transition-[color,filter] group-hover:text-foreground group-hover:grayscale-0 group-focus-visible:text-foreground group-focus-visible:grayscale-0 motion-reduce:transition-none" />
                            ) : item.icon ? (
                              <StackIcon name={item.icon} />
                            ) : logoUrl ? (
                              <RemoteBookmarkIcon src={logoUrl} />
                            ) : (
                              <LinkIcon className="size-5" />
                            )}
                          </span>
                          <span className="min-w-0 underline-offset-4 group-hover:underline group-focus-visible:underline">{item.title}</span>
                          <ArrowRightUpIcon
                            className="size-3 shrink-0 opacity-0 transition-[opacity,translate] duration-200 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 motion-safe:-translate-x-0.5 motion-safe:translate-y-0.5 motion-safe:group-hover:translate-none motion-safe:group-focus-visible:translate-none motion-reduce:transition-none"
                            aria-hidden
                          />
                        </span>
                        <span className="block pl-7 leading-6 text-muted-foreground">{item.description}</span>
                      </a>
                    </li>
                  );
                })}
              />
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
