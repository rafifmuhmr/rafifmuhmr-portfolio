import "server-only";

import type { SanityDocument } from "@sanity/client";
import type { BlogPost } from "@/config/blog";
import { client } from "@/sanity/lib/client";

export const blogPath = "/desk/blog";

export function blogWriteToken() {
  return process.env.SANITY_BLOG_WRITE_TOKEN?.trim() || process.env.SANITY_SEO_WRITE_TOKEN?.trim();
}

export function validBlogId(id: string) {
  return /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,119}$/.test(id) && !/^(drafts|versions)\./.test(id);
}

export type BlogSummary = Pick<BlogPost, "title" | "date" | "category"> & { _id: string; slug: string; coverUrl?: string | null; published: boolean; draft: boolean };
export type BlogArticle = BlogSummary & Pick<BlogPost, "description"> & {
  _rev: string;
  slugId?: string | null;
  previousSlugs?: string[];
  cover?: {asset?: {_ref?: string}};
  coverAlt?: BlogPost["coverAlt"];
  coverCredit?: BlogPost["coverCredit"];
  references?: (BlogPost["references"][number] & { _key?: string; _type?: string })[];
  sections: (BlogPost["sections"][number] & { _key?: string; _type?: string })[];
};

export function blogClient() {
  const token = blogWriteToken();
  return client.withConfig({ useCdn: false, perspective: "published", ...(token ? { token } : {}) });
}

function versionsClient() {
  return blogClient().withConfig({ perspective: blogWriteToken() ? "raw" : "published" });
}

export async function listBlogArticles() {
  const docs = await versionsClient().fetch<BlogArticle[]>(
    '*[_type == "blogArticle" && !(_id in path("versions.**"))] | order(date desc, _id asc){_id, title, date, category, "slug": slug.current, "coverUrl": cover.asset->url}',
    {}, { cache: "no-store" },
  );
  const entries = new Map<string, BlogSummary>();
  for (const doc of docs) {
    const id = doc._id.replace(/^drafts\./, "");
    if (!validBlogId(id)) continue;
    const previous = entries.get(id);
    const draft = doc._id !== id;
    entries.set(id, {
      ...(draft || !previous ? doc : previous),
      _id: id, published: !draft || Boolean(previous?.published), draft: draft || Boolean(previous?.draft),
    });
  }
  return [...entries.values()];
}

export async function getBlogVersions(id: string, writer = versionsClient()) {
  const docs = await writer.fetch<(BlogArticle & SanityDocument)[]>(
    '*[_type == "blogArticle" && _id in [$id, $draftId]]{..., "slug": slug.current, "slugId": slugId.current, "coverUrl": cover.asset->url}',
    { id, draftId: `drafts.${id}` }, { cache: "no-store" },
  );
  return { published: docs.find((doc) => doc._id === id), draft: docs.find((doc) => doc._id === `drafts.${id}`) };
}

export async function readBlogArticle(id: string): Promise<BlogArticle | null> {
  const { draft, published } = await getBlogVersions(id);
  const article = draft ?? published;
  return article ? { ...article, published: Boolean(published), draft: Boolean(draft) } : null;
}
