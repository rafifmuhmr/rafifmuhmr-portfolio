import Link from "next/link";
import { bookmarkLogo } from "@/config/bookmarks";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@solar-icons/react/linear";
import { AdminDocumentStatus } from "../../admin-document-status";
import { AdminNotice } from "../../admin-notice";
import { AdminShell } from "../../admin-shell";
import { requireAdmin } from "../../auth";
import { saveBookmark } from "../actions";
import { readBookmark, bookmarkWriteToken } from "../bookmark-data";
import { BookmarkForm } from "./bookmark-form";

export default async function BookmarkPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  const adding = id === "new";
  const bookmark = adding ? undefined : await readBookmark(id).catch(() => undefined);
  if (bookmark === null) notFound();

  return (
    <AdminShell title={adding ? "Add bookmark" : bookmark?.title || "Edit bookmark"}
      description="Edit the website link, logo, and localized descriptions.">
      <div className="flex min-w-0 max-w-3xl flex-wrap items-center justify-between gap-3">
        <Link href="/desk/bookmarks" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon size={16} aria-hidden /> Bookmarks
        </Link>
        {bookmark && <AdminDocumentStatus published={Boolean(bookmark.publishedRevision)} draft={Boolean(bookmark.draftRevision)} />}
      </div>
      {bookmark && saved === "draft" && <AdminNotice key={`notice-${bookmark.draftRevision}`} successTitle="Bookmark draft saved." errorTitle="Could not save bookmark." />}
      {bookmark && saved === "publish" && <AdminNotice key={`notice-${bookmark.publishedRevision}`} successTitle="Bookmark published." errorTitle="Could not publish bookmark." />}
      {bookmark && saved === "publish-failed" && <AdminNotice key={`notice-${bookmark.draftRevision}`} successTitle="Bookmark published."
        errorTitle="Could not publish bookmark." error="The draft was saved. Reload and check Sanity write access before retrying." />}
      {adding || bookmark ? (
        <BookmarkForm key={bookmark?.draftRevision ?? bookmark?.publishedRevision ?? "new"} bookmark={bookmark ?? {}}
          fallbackLogo={bookmark ? bookmarkLogo(bookmark.id) : undefined} canWrite={Boolean(bookmarkWriteToken())}
          action={saveBookmark.bind(null, bookmark ? { id, revision: { draft: bookmark.draftRevision, published: bookmark.publishedRevision } } : null)} />
      ) : <p role="alert" className="text-sm text-destructive">Could not load this bookmark from Sanity. Reload and try again.</p>}
    </AdminShell>
  );
}
