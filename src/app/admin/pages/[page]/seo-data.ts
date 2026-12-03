import "server-only";
import { notFound } from "next/navigation";
import { websitePages, type WebsitePage } from "@/config/website-pages";
import { client } from "@/sanity/lib/client";

export const locales = ["en", "id"] as const;
export type SeoFields = { title?: string; description?: string };
export type SeoDocument = Partial<Record<(typeof locales)[number], SeoFields & { image?: unknown; _type?: string }>> & {
  _rev: string;
};

export const seoClient = client.withConfig({ useCdn: false, perspective: "published" });

export function getWebsitePage(key: string) {
  if (!Object.hasOwn(websitePages, key)) notFound();
  return websitePages[key as WebsitePage];
}

export function readSeo(key: string) {
  return seoClient.fetch<SeoDocument | null>(
    '*[_id == $id && _type == "pageSeo"][0]{_rev, en, id}',
    { id: `page-seo-${key}` },
    { cache: "no-store" },
  );
}
