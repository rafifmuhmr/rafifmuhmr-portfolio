import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminDocumentStatus } from "../../admin-document-status";
import { AdminNotice } from "../../admin-notice";
import { AdminShell } from "../../admin-shell";
import { requireAdmin } from "../../auth";
import { saveBlogArticle } from "../actions";
import { blogPath, blogWriteToken, readBlogArticle, validBlogId } from "../data";
import { ArticleForm } from "./article-form";

export default async function EditBlogArticle({
  params, searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  if (!validBlogId(id)) notFound();
  const article = await readBlogArticle(id);
  if (!article) notFound();
  const { saved } = await searchParams;

  return (
    <AdminShell title={article.title?.en || "Untitled article"} description={article.draft ? "Edit this draft before publishing it." : "Save your edits as a draft or update the published article."}>
      <div className="flex min-w-0 w-full flex-wrap items-center justify-between gap-3">
        <Link href={blogPath} className="w-fit text-sm text-muted-foreground underline-offset-4 hover:underline">Back to blog articles</Link>
        <AdminDocumentStatus published={article.published} draft={article.draft} />
      </div>
      {saved === "1" && <AdminNotice key={`saved-${article._rev}`} successTitle="Article saved" errorTitle="Could not save the article" />}
      <ArticleForm key={article._rev} article={article} canSave={Boolean(blogWriteToken())}
        action={saveBlogArticle.bind(null, id, article._rev)} />
    </AdminShell>
  );
}
