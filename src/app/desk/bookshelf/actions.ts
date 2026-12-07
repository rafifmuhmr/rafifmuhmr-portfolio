"use server";

import { revalidatePath } from "next/cache";
import { slugFromTitle } from "@/lib/content-slug";
import { redirect } from "next/navigation";
import { bulkAdminDocuments } from "../admin-bulk-documents";
import { logoByteLimit, rasterImageTypes } from "../admin-logo-options";
import { requireAdmin } from "../auth";
import { getBookVersions, bookClient, bookWriteToken, validBookId } from "./book-data";
import { bookValidationError } from "./book-fields";

type Revision = { draft: string | null; published: string | null };
type Result = { error: string };

export async function saveBook(target: { id: string; revision: Revision } | null, _previous: Result | null, data: FormData): Promise<Result> {
  await requireAdmin();
  if (!bookWriteToken() || (target && !validBookId(target.id))) return { error: "Book editing is unavailable." };
  const intent = data.get("intent");
  if (intent !== "draft" && intent !== "publish") return { error: "Choose Save draft or Publish." };

  const text = (value: FormDataEntryValue | null) => typeof value === "string" ? value.trim() : "";
  const title = text(data.get("title"));
  const slug = text(data.get("slug")) || slugFromTitle(title, 160);
  const number = (key: string) => {
    const value = text(data.get(key));
    return value ? Number(value) : undefined;
  };
  const changes = {
    title, slug: { _type: "slug", current: slug },
    author: text(data.get("author")),
    href: text(data.get("href")) || undefined,
    category: text(data.get("category")) || undefined,
    shelfOrder: number("shelfOrder"),
    widthMm: number("widthMm"), heightMm: number("heightMm"),
    gramediaRating: number("gramediaRating"), editorialRating: number("editorialRating"),
    description: { en: text(data.get("description.en")), id: text(data.get("description.id")) },
  };
  const error = bookValidationError(changes, intent === "publish");
  if (error) return { error };

  const logo = data.get("cover");
  const removeCover = data.get("removeCover") === "1" && !logo;
  if (logo !== null && (!(logo instanceof File) || !logo.size || logo.size > logoByteLimit || !rasterImageTypes.includes(logo.type))) {
    return { error: "Choose a JPG, PNG, or WebP cover up to 4 MB." };
  }
  const id = target?.id ?? `book-${crypto.randomUUID()}`;
  const draftId = `drafts.${id}`;
  let saved = intent;
  try {
    const writer = bookClient();
    const { draft, published } = await getBookVersions(id, writer);
    if (target && ((!draft && !published) || (draft?._rev ?? null) !== target.revision.draft ||
        (published?._rev ?? null) !== target.revision.published)) {
      return { error: "This book changed since you opened it. Reload before saving." };
    }
    if (intent === "publish" && !logo && (removeCover || !(draft ?? published)?.cover?.asset?._ref)) return { error: "Add a cover before publishing." };
    if (slug && await writer.fetch<boolean>(
      'defined(*[_type == "book" && slug.current == $slug && !(_id in [$id, $draftId]) && !(_id in path("versions.**"))][0]._id)',
      { slug, id, draftId }, { cache: "no-store" },
    )) return { error: "Another book already uses this slug." };
    const fields: Record<string, unknown> = { ...changes };
    if (removeCover) fields.cover = undefined;
    if (logo instanceof File) {
      const asset = await writer.assets.upload("image", Buffer.from(await logo.arrayBuffer()), {
        filename: logo.name,
        contentType: logo.type,
      });
      fields.cover = { _type: "image", asset: { _type: "reference", _ref: asset._id } };

    }
    const cleared = Object.keys(fields).filter((key) => fields[key] === undefined);
    const values = Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
    const existing = Object.fromEntries(Object.entries(published ?? {}).filter(([key]) =>
      !key.startsWith("_") && !cleared.includes(key) && key !== "coverUrl",
    ));
    const patch = draft && writer.patch(draftId).ifRevisionId(draft._rev).set(values);
    if (patch && cleared.length) patch.unset(cleared);
    const updated = patch ? await patch.commit() : await writer.create({ ...existing, ...values, _id: draftId, _type: "book" });

    if (intent === "publish") {
      try {
        await writer.action({
          actionType: "sanity.action.document.publish",
          draftId,
          publishedId: id,
          ifDraftRevisionId: updated._rev,
          ...(published ? { ifPublishedRevisionId: published._rev } : {}),
        });
      } catch {
        saved = "draft";
      }
    }
  } catch {
    return { error: "Could not save the book. Check Sanity write access and try again." };
  }

  revalidatePath("/desk/bookshelf");
  if (saved === "publish") revalidatePublicBookshelf();
  redirect(`/desk/bookshelf/${encodeURIComponent(id)}?saved=${saved === intent ? saved : "publish-failed"}`);
}

export async function bulkBookAction(intent: "publish" | "unpublish" | "delete", ids: string[]) {
  await requireAdmin();
  if (!bookWriteToken() || !["publish", "unpublish", "delete"].includes(intent) ||
      !Array.isArray(ids) || ids.length < 1 || ids.length > 10 ||
      !ids.every((id) => typeof id === "string" && validBookId(id))) {
    return { changed: 0, failed: 0, incomplete: 0, error: "Book actions are unavailable." };
  }

  const writer = bookClient();
  const result = await bulkAdminDocuments(writer, intent, ids, (id) => getBookVersions(id, writer),
    (draft) => Boolean(draft.cover?.asset?._ref) && !bookValidationError(draft, true),
    (doc) => ({ title: doc.title ?? "" }));
  if (result.changed) {
    revalidatePath("/desk/bookshelf");
    revalidatePublicBookshelf();
  }
  return result;
}

function revalidatePublicBookshelf() {
  revalidatePath("/en/bookshelf");
  revalidatePath("/id/bookshelf");
}
