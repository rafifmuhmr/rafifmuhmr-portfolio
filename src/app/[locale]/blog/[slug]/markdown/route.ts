import {getBlogPosts} from "@/lib/get-blog-posts";
import {blogMarkdown, blogSlug, resolveBlogPost} from "@/lib/blog-markdown";

export async function GET(_request: Request, {params}: {params: Promise<{locale: string; slug: string}>}) {
  const {locale, slug} = await params;
  if (locale !== "en" && locale !== "id") return new Response("Not found", {status: 404});
  const post = resolveBlogPost(await getBlogPosts(), locale, slug);
  if (!post) return new Response("Not found", {status: 404});
  if (slug !== blogSlug(post, locale)) {
    return Response.redirect(new URL(`/${locale}/blog/${blogSlug(post, locale)}/markdown`, _request.url), 308);
  }
  return new Response(blogMarkdown(post, locale), {headers: {
    "Content-Type": "text/plain; charset=utf-8",
    "X-Robots-Tag": "noindex",
    "X-Content-Type-Options": "nosniff",
  }});
}
