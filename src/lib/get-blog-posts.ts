import { cache } from "react";
import { blogPosts, type BlogPost } from "@/config/blog";

type PublishedArticle = Omit<BlogPost, "preview" | "references" | "coverCredit"> & {
  references: BlogPost["references"] | null;
  coverCredit: BlogPost["coverCredit"] | null;
};

export const getBlogPosts = cache(async (): Promise<BlogPost[]> => {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.NEXT_PUBLIC_SANITY_DATASET) {
    return blogPosts;
  }

  try {
    const { client } = await import("@/sanity/lib/client");
    const articles = await client
      .withConfig({ useCdn: false, perspective: "published" })
      .fetch<PublishedArticle[]>(
        `*[_type == "blogArticle" && defined(slug.current)]
          | order(date desc, _createdAt asc, slug.current asc) {
          "slug": slug.current, "slugId": slugId.current, previousSlugs,
          date, title, description, category, coverAlt, coverCredit,
          "cover": cover.asset->url,
          sections[]{id, title, paragraphs, richContent},
          references[]{title, url}
        }`,
        {},
        { next: { revalidate: 60 } },
      );

    return articles.map((article) => ({
      ...article,
      preview: false,
      coverCredit: article.coverCredit ?? undefined,
      references: article.references ?? [],
    }));
  } catch (error) {
    console.error("Could not load published blog articles from Sanity", error);
    return blogPosts;
  }
});
