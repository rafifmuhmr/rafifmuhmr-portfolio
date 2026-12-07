import { getTranslations } from "next-intl/server";

import { bookmarkGroups } from "@/config/bookmarks";

type Category = (typeof bookmarkGroups)[number]["category"];
type BookmarkItem = {
  id: string;
  title: string;
  href: string;
  description: string;
  icon?: string;
  logo?: string;
  lightLogo?: string;
  idleLogo?: string;
  monochrome?: boolean;
  uploadedLogo?: string;
};

type PublishedBookmark = Pick<BookmarkItem, "id" | "title" | "href"> & {
  category: Category;
  description: Record<"en" | "id", string>;
  uploadedLogo: string | null;
  hideDefaultLogo?: boolean;
};

const builtInItems = new Map<string, Omit<BookmarkItem, "description">>();
for (const group of bookmarkGroups) {
  for (const item of group.items) builtInItems.set(`bookmark-${item.id}`, item);
}

function isWebUrl(href: string) {
  const url = URL.parse(href);
  return url?.protocol === "https:" || url?.protocol === "http:";
}

export async function getBookmarkGroups(locale: "en" | "id") {
  if (process.env.NEXT_PUBLIC_SANITY_PROJECT_ID && process.env.NEXT_PUBLIC_SANITY_DATASET) {
    try {
      const { client } = await import("@/sanity/lib/client");
      const bookmarks = await client.withConfig({ useCdn: false, perspective: "published" }).fetch<PublishedBookmark[]>(
        `*[_type == "bookmark" && defined(href) && defined(title) && defined(description.en) && defined(description.id)]
          | order(coalesce(order, 100) asc, title asc, _id asc) {
            "id": _id, title, href, description, category, hideDefaultLogo, "uploadedLogo": logo.asset->url
          }`,
        {},
        { next: { revalidate: 60 } },
      );

      return bookmarkGroups.map(({ category }) => ({
        category,
        items: bookmarks.filter((bookmark) => bookmark.category === category && isWebUrl(bookmark.href))
          .map(({ id, title, href, description, uploadedLogo, hideDefaultLogo }): BookmarkItem => {
            const builtIn = builtInItems.get(id);
            return {
              ...(hideDefaultLogo ? undefined : builtIn),
              id: builtIn?.id ?? id,
              title,
              href,
              description: description[locale],
              uploadedLogo: uploadedLogo ?? undefined,
            };
          }),
      }));
    } catch (error) {
      console.error("Could not load published bookmarks from Sanity", error);
    }
  }

  const t = await getTranslations({ locale, namespace: "BookmarksPage" });
  return bookmarkGroups.map(({ category, items }) => ({
    category,
    items: items.map((item): BookmarkItem => ({ ...item, description: t(`items.${item.id}`) })),
  }));
}
