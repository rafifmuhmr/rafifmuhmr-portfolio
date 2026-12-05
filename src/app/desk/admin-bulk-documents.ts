import "server-only";

import type { SanityClient, SanityDocument } from "@sanity/client";

export async function bulkAdminDocuments<T extends SanityDocument>(
  writer: SanityClient,
  intent: "publish" | "unpublish" | "delete",
  ids: string[],
  getVersions: (id: string) => Promise<{ draft?: T; published?: T }>,
  canPublish: (draft: T) => boolean,
  revisionGuardFields: (doc: T) => Record<string, unknown>,
) {
  let changed = 0;
  let failed = 0;
  let incomplete = 0;
  for (const id of new Set(ids)) {
    try {
      const { draft, published } = await getVersions(id);
      if (intent === "publish" && draft) {
        if (!canPublish(draft)) {
          incomplete++;
          continue;
        }
        await writer.action({
          actionType: "sanity.action.document.publish",
          draftId: draft._id,
          publishedId: id,
          ifDraftRevisionId: draft._rev,
          ...(published ? { ifPublishedRevisionId: published._rev } : {}),
        });
      } else if (intent === "unpublish" && published) {
        await writer.action({
          actionType: "sanity.action.document.unpublish",
          draftId: `drafts.${id}`,
          publishedId: id,
        });
      } else if (intent === "delete" && (draft || published)) {
        const transaction = writer.transaction();
        for (const doc of [draft, published]) {
          if (!doc) continue;
          transaction.patch(doc._id, (patch) => patch.ifRevisionId(doc._rev).set(revisionGuardFields(doc)));
          transaction.delete(doc._id);
        }
        await transaction.commit();
      } else {
        continue;
      }
      changed++;
    } catch {
      failed++;
    }
  }
  return { changed, failed, incomplete };
}
