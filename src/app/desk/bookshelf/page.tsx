import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { AdminOrderedTable } from "../admin-ordered-table";
import { AdminShell } from "../admin-shell";
import { requireAdmin } from "../auth";
import { bulkBookAction } from "./actions";
import { readBookEntries, bookWriteToken } from "./book-data";

const description = "Manage the books displayed on your portfolio.";

export default async function BookshelfPage() {
  await requireAdmin();
  const books = await readBookEntries().catch(() => null);
  const add = <Link href="/desk/bookshelf/new" className={buttonVariants()}><PlusIcon aria-hidden /> Add book</Link>;

  if (!books) return <AdminShell title="Bookshelf" description={description} headingAction={add}>
    <p role="alert" className="text-sm text-muted-foreground">Could not load books from Sanity. Reload and try again.</p>
  </AdminShell>;

  const entries = books.map(({ id, title, author, category, coverUrl, shelfOrder, draftRevision, publishedRevision }) => ({
    id, title: { en: title }, searchText: [author, category].filter(Boolean).join(" "),
    order: shelfOrder, logo: coverUrl ? { light: coverUrl } : undefined, draftRevision, publishedRevision,
  }));

  return <AdminShell><AdminOrderedTable entries={entries} addAction={add} canWrite={Boolean(bookWriteToken())}
    singular="book" plural="books" heading="Bookshelf" columnLabel="Book" basePath="/desk/bookshelf"
    fixedColumns showSinglePage description={description} bulkAction={bulkBookAction} /></AdminShell>;
}
