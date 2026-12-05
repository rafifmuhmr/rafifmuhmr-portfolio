import { AdminShell } from "../admin-shell";
import { requireAdmin } from "../auth";
import { BlogTable } from "./blog-table";
import { blogWriteToken, listBlogArticles } from "./data";

export default async function BlogArticlesPage() {
  await requireAdmin();
  const articles = await listBlogArticles();

  return <AdminShell><BlogTable articles={articles} canWrite={Boolean(blogWriteToken())} /></AdminShell>;
}
