import { client } from "@/sanity/lib/client";
import { books } from "./books";

type SanityBook = {
  id: string;
  title: string;
  author: string;
  cover: string;
  category: (typeof books)[number]["category"];
  description: { en: string; id: string };
  widthMm: number;
  heightMm: number;
  editorialRating: number;
  gramediaRating: number | null;
  href: string | null;
};

export async function getBooks() {
  try {
    const publishedBooks = await client
      .withConfig({ useCdn: false, perspective: "published" })
      .fetch<SanityBook[]>(
        `*[_type == "book"] | order(shelfOrder asc, slug.current asc) {
          "id": slug.current,
          title,
          author,
          "cover": cover.asset->url,
          category,
          description,
          widthMm,
          heightMm,
          editorialRating,
          gramediaRating,
          href
        }`,
        {},
        { next: { revalidate: 60 } }
      );

    if (publishedBooks.length === 0) return books;

    return publishedBooks.map(({ gramediaRating, href, ...book }) => ({
      ...book,
      gramediaRating: gramediaRating ?? undefined,
      href: href ?? undefined,
    }));
  } catch (error) {
    console.error("Could not load published Bookshelf data from Sanity", error);
    return books;
  }
}
