import "server-only";

import type { Metadata } from "next";
import { site } from "@/config/site";
import type { WebsitePage } from "@/config/website-pages";
import { client } from "@/sanity/lib/client";

export async function websitePageMetadata(page: WebsitePage, locale: string, defaults: Metadata): Promise<Metadata> {
  if (locale !== "en" && locale !== "id") return defaults;

  const seo = await client.fetch<{
    title?: string | null;
    description?: string | null;
    image?: string | null;
  } | null>(
    `*[_type == "pageSeo" && _id == $documentId][0]{"localized": select($locale == "id" => id, en)}.localized{
      title, description, "image": image.asset->url
    }`,
    { documentId: `page-seo-${page}`, locale },
    { perspective: "published", next: { revalidate: 60 } },
  ).catch(() => null);

  const title = seo?.title?.trim();
  const description = seo?.description?.trim();
  const image = seo?.image;
  if (!title && !description && !image) return defaults;

  return {
    ...defaults,
    ...(title && { title: { absolute: title } }),
    ...(description && { description }),
    openGraph: {
      siteName: site.name,
      url: defaults.alternates?.canonical?.toString(),
      locale: locale === "id" ? "id_ID" : "en_US",
      images: [`${site.url}/og/${locale}.png`],
      title: defaults.title ?? undefined,
      description: defaults.description ?? undefined,
      ...defaults.openGraph,
      ...(title && { title }),
      ...(description && { description }),
      ...(image && { images: [image] }),
    },
    twitter: {
      card: "summary_large_image",
      images: [`${site.url}/og/${locale}.png`],
      title: defaults.title ?? undefined,
      description: defaults.description ?? undefined,
      ...defaults.twitter,
      ...(title && { title }),
      ...(description && { description }),
      ...(image && { images: [image] }),
    },
  };
}
