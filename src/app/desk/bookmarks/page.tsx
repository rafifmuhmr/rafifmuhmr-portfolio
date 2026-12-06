import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { bookmarkGroups } from "@/config/bookmarks";
import { AdminOrderedTable } from "../admin-ordered-table";
import { AdminShell } from "../admin-shell";
import { requireAdmin } from "../auth";
import { bulkBookmarkAction } from "./actions";
import { bookmarkCategories } from "./bookmark-fields";
import { readBookmarkEntries, bookmarkWriteToken } from "./bookmark-data";

const description = "Manage the links displayed on your portfolio.";
const builtInLogos = new Map<string, { light?: string; dark?: string }>();
for (const { items } of bookmarkGroups) {
  for (const item of items) {
    if ("logo" in item && item.logo) {
      builtInLogos.set(`bookmark-${item.id}`, "lightLogo" in item && item.lightLogo
        ? { light: item.lightLogo, dark: item.logo }
        : { light: item.logo });
    }
  }
}

export default async function BookmarksPage() {
  await requireAdmin();
  const bookmarks = await readBookmarkEntries().catch(() => null);
  const add = <Link href="/desk/bookmarks/new" className={buttonVariants()}><PlusIcon aria-hidden /> Add bookmark</Link>;

  if (!bookmarks) return <AdminShell title="Bookmarks" description={description} headingAction={add}>
    <p role="alert" className="text-sm text-muted-foreground">Could not load bookmarks from Sanity. Reload and try again.</p>
  </AdminShell>;

  const categoryOrder = new Map<string, number>(bookmarkCategories.map(({ value }, index) => [value, index]));
  bookmarks.sort((a, b) =>
    (categoryOrder.get(a.category ?? "") ?? bookmarkCategories.length) - (categoryOrder.get(b.category ?? "") ?? bookmarkCategories.length)
    || (a.order ?? 100) - (b.order ?? 100)
    || (a.title ?? "").localeCompare(b.title ?? ""),
  );
  const entries = bookmarks.map(({ id, title, href, category, logoUrl, ...entry }) => ({
    ...entry, id, title: { en: title },
    category: bookmarkCategories.find(({ value }) => value === category)?.label,
    searchText: [href, category].filter(Boolean).join(" "),
    logo: logoUrl ? { light: logoUrl } : builtInLogos.get(id),
  }));

  return <AdminShell><AdminOrderedTable entries={entries} addAction={add} canWrite={Boolean(bookmarkWriteToken())}
    singular="bookmark" plural="bookmarks" heading="Bookmarks" columnLabel="Bookmark" showCategory showSinglePage basePath="/desk/bookmarks"
    description={description} bulkAction={bulkBookmarkAction} /></AdminShell>;
}
