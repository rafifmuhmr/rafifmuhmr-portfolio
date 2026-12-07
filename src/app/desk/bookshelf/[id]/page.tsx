import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@solar-icons/react/linear";
import { AdminDocumentStatus } from "../../admin-document-status";
import { AdminNotice } from "../../admin-notice";
import { AdminShell } from "../../admin-shell";
import { requireAdmin } from "../../auth";
import { saveBook } from "../actions";
import { readBook, bookWriteToken } from "../book-data";
import { BookForm } from "./book-form";

export default async function BookPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  const adding = id === "new";
  const book = adding ? undefined : await readBook(id).catch(() => undefined);
  if (book === null) notFound();

  return (
    <AdminShell title={adding ? "Add book" : book?.title || "Edit book"}
      description="Edit the book details, cover, and localized descriptions.">
      <div className="flex min-w-0 max-w-3xl xl:max-w-[71.5rem] flex-wrap items-center justify-between gap-3">
        <Link href="/desk/bookshelf" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon size={16} aria-hidden /> Bookshelf
        </Link>
        {book && <AdminDocumentStatus published={Boolean(book.publishedRevision)} draft={Boolean(book.draftRevision)} />}
      </div>
      {book && saved === "draft" && <AdminNotice key={`notice-${book.draftRevision}`} successTitle="Book draft saved." errorTitle="Could not save book." />}
      {book && saved === "publish" && <AdminNotice key={`notice-${book.publishedRevision}`} successTitle="Book published." errorTitle="Could not publish book." />}
      {book && saved === "publish-failed" && <AdminNotice key={`notice-${book.draftRevision}`} successTitle="Book published."
        errorTitle="Could not publish book." error="The draft was saved. Reload and check Sanity write access before retrying." />}
      {adding || book ? (
        <BookForm key={book?.draftRevision ?? book?.publishedRevision ?? "new"} book={book ?? {}} canWrite={Boolean(bookWriteToken())}
          action={saveBook.bind(null, book ? { id, revision: { draft: book.draftRevision, published: book.publishedRevision } } : null)} />
      ) : <p role="alert" className="text-sm text-destructive">Could not load this book from Sanity. Reload and try again.</p>}
    </AdminShell>
  );
}
