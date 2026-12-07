import "server-only";

import type { SanityDocument } from "@sanity/client";
import { client } from "@/sanity/lib/client";
import type { BookmarkRecord, BookmarkFields } from "./bookmark-fields";

type BookmarkDocument = SanityDocument & BookmarkFields & Pick<BookmarkRecord, "logoUrl">;
type Versions = { published?: BookmarkDocument; draft?: BookmarkDocument };

export function bookmarkWriteToken() {
  return process.env.SANITY_BOOKMARK_WRITE_TOKEN?.trim() || process.env.SANITY_SEO_WRITE_TOKEN?.trim();
}

export function bookmarkClient() {
  const token = bookmarkWriteToken();
  return client.withConfig({ useCdn: false, perspective: token ? "raw" : "published", ...(token ? { token } : {}) });
}

export function validBookmarkId(id: string) {
  return /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,119}$/.test(id) && !/^(drafts|versions)\./.test(id);
}

function bookmarkEntry(id: string, { draft, published }: Versions): BookmarkRecord {
  const { title, href, description, category, order, logoUrl } = (draft ?? published)!;
  return { id, title, href, description, category, order, logoUrl,
    draftRevision: draft?._rev ?? null, publishedRevision: published?._rev ?? null };
}

export async function readBookmarkEntries() {
  const docs = await bookmarkClient().fetch<BookmarkDocument[]>(
    '*[_type == "bookmark" && !(_id in path("versions.**"))]{_id, _rev, title, href, description, category, order, "logoUrl": coalesce(logo.asset->url, select(hideDefaultLogo == true => ""))}',
    {},
    { cache: "no-store" },
  );
  const versions = new Map<string, Versions>();
  for (const doc of docs) {
    const id = doc._id.replace(/^drafts\./, "");
    if (!validBookmarkId(id)) continue;
    const entry = versions.get(id) ?? {};
    if (id === doc._id) entry.published = doc;
    else entry.draft = doc;
    versions.set(id, entry);
  }
  return [...versions].map(([id, entry]) => bookmarkEntry(id, entry))
    .sort((a, b) => (a.order ?? 100) - (b.order ?? 100) || a.id.localeCompare(b.id));
}

export async function getBookmarkVersions(id: string, writer = bookmarkClient()) {
  const docs = await writer.fetch<BookmarkDocument[]>(
    '*[_type == "bookmark" && _id in [$id, $draftId]]{..., "logoUrl": coalesce(logo.asset->url, select(hideDefaultLogo == true => ""))}',
    { id, draftId: `drafts.${id}` },
    { cache: "no-store" },
  );
  return { published: docs.find((doc) => doc._id === id), draft: docs.find((doc) => doc._id === `drafts.${id}`) };
}

export async function readBookmark(id: string) {
  if (!validBookmarkId(id)) return null;
  const versions = await getBookmarkVersions(id);
  return versions.draft || versions.published ? bookmarkEntry(id, versions) : null;
}
