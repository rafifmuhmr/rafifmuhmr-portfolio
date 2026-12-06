import "server-only";

import type { SanityDocument } from "@sanity/client";
import { client } from "@/sanity/lib/client";
import type { BookRecord, BookFields } from "./book-fields";

type BookDocument = SanityDocument & BookFields & Pick<BookRecord, "coverUrl">;
type Versions = { published?: BookDocument; draft?: BookDocument };

export function bookWriteToken() {
  return process.env.SANITY_BOOK_WRITE_TOKEN?.trim() || process.env.SANITY_SEO_WRITE_TOKEN?.trim();
}

export function bookClient() {
  const token = bookWriteToken();
  return client.withConfig({ useCdn: false, perspective: token ? "raw" : "published", ...(token ? { token } : {}) });
}

export function validBookId(id: string) {
  return /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,119}$/.test(id) && !/^(drafts|versions)\./.test(id);
}

function bookEntry(id: string, { draft, published }: Versions): BookRecord {
  const { title, author, href, description, category, shelfOrder, slug, widthMm, heightMm, gramediaRating, editorialRating, coverUrl } = (draft ?? published)!;
  return { id, title, author, href, description, category, shelfOrder, slug, widthMm, heightMm, gramediaRating, editorialRating, coverUrl,
    draftRevision: draft?._rev ?? null, publishedRevision: published?._rev ?? null };
}

export async function readBookEntries() {
  const docs = await bookClient().fetch<BookDocument[]>(
    '*[_type == "book" && !(_id in path("versions.**"))]{_id, _rev, title, author, category, shelfOrder, "coverUrl": cover.asset->url}',
    {},
    { cache: "no-store" },
  );
  const versions = new Map<string, Versions>();
  for (const doc of docs) {
    const id = doc._id.replace(/^drafts\./, "");
    if (!validBookId(id)) continue;
    const entry = versions.get(id) ?? {};
    if (id === doc._id) entry.published = doc;
    else entry.draft = doc;
    versions.set(id, entry);
  }
  return [...versions].map(([id, entry]) => bookEntry(id, entry))
    .sort((a, b) => (a.shelfOrder ?? Infinity) - (b.shelfOrder ?? Infinity) || a.id.localeCompare(b.id));
}

export async function getBookVersions(id: string, writer = bookClient()) {
  const docs = await writer.fetch<BookDocument[]>(
    '*[_type == "book" && _id in [$id, $draftId]]{..., "coverUrl": cover.asset->url}',
    { id, draftId: `drafts.${id}` },
    { cache: "no-store" },
  );
  return { published: docs.find((doc) => doc._id === id), draft: docs.find((doc) => doc._id === `drafts.${id}`) };
}

export async function readBook(id: string) {
  if (!validBookId(id)) return null;
  const versions = await getBookVersions(id);
  return versions.draft || versions.published ? bookEntry(id, versions) : null;
}
