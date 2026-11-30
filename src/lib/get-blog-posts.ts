import { cache } from "react";
import { blogPosts, type BlogPost } from "@/config/blog";

type PublishedArticle = Omit<BlogPost, "preview" | "references"> & {
  references: BlogPost["references"] | null;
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
          "slug": slug.current,
          date, title, description, category, coverAlt, coverCredit,
          "cover": cover.asset->url,
          sections[]{id, title, paragraphs},
          references[]{title, url}
        }`,
        {},
        { next: { revalidate: 60 } },
      );

    return articles.map((article) => ({
      ...article,
      preview: false,
      references: article.references ?? [],
    }));
  } catch (error) {
    console.error("Could not load published blog articles from Sanity", error);
    return blogPosts;
  }
});
