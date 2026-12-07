"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { recognitionTag } from "@/lib/recognition-content";
import { bulkAdminDocuments } from "../admin-bulk-documents";
import { logoByteLimit, logoTypes } from "../admin-logo-options";
import { requireAdmin } from "../auth";
import { getRecognitionVersions, recognitionClient, recognitionWriteToken, validRecognitionId } from "./recognition-data";
import { recognitionValidationError } from "./recognition-fields";

type Revision = { draft: string | null; published: string | null };
type Result = { error: string };

export async function saveRecognition(target: { id: string; revision: Revision } | null, _previous: Result | null, data: FormData): Promise<Result> {
  await requireAdmin();
  if (!recognitionWriteToken() || (target && !validRecognitionId(target.id))) return { error: "Recognition editing is unavailable." };
  const intent = data.get("intent");
  if (intent !== "draft" && intent !== "publish") return { error: "Choose Save draft or Publish." };

  const text = (value: FormDataEntryValue | null) => typeof value === "string" ? value.trim() : "";
  const changes = {
    title: text(data.get("title")),
    issuer: text(data.get("issuer")),
    category: text(data.get("category")),
    issued: text(data.get("issued")) || undefined,
    credentialUrl: text(data.get("credentialUrl")) || undefined,
    order: Number(text(data.get("order"))),
    tags: data.getAll("tags").map(text).filter(Boolean),
  };
  const error = recognitionValidationError(changes, intent === "publish");
  if (error) return { error };

  const logo = data.get("logo");
  if (logo !== null && (!(logo instanceof File) || !logo.size || logo.size > logoByteLimit || !logoTypes.includes(logo.type))) {
    return { error: "Choose a JPG, PNG, WebP, or SVG logo up to 4 MB." };
  }
  const id = target?.id ?? `recognition-${crypto.randomUUID()}`;
  const draftId = `drafts.${id}`;
  let saved = intent;
  try {
    const writer = recognitionClient();
    const { draft, published } = await getRecognitionVersions(id, writer);
    if (target && ((!draft && !published) || (draft?._rev ?? null) !== target.revision.draft ||
        (published?._rev ?? null) !== target.revision.published)) {
      return { error: "This Recognition changed since you opened it. Reload before saving." };
    }
    const fields: Record<string, unknown> = { ...changes };
    if (logo instanceof File) {
      const asset = await writer.assets.upload("image", Buffer.from(await logo.arrayBuffer()), {
        filename: logo.name,
        contentType: logo.type,
      });
      fields.hideDefaultLogo = undefined;
      fields.logo = { _type: "image", asset: { _type: "reference", _ref: asset._id } };
    } else if (data.get("remove.logo") === "1") {
      fields.logo = undefined;
      fields.hideDefaultLogo = true;
    }
    const cleared = Object.keys(fields).filter((key) => fields[key] === undefined);
    const values = Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
    const existing = Object.fromEntries(Object.entries(published ?? {}).filter(([key]) =>
      !key.startsWith("_") && !cleared.includes(key) && key !== "logoUrl",
    ));
    const patch = draft && writer.patch(draftId).ifRevisionId(draft._rev).set(values);
    if (patch && cleared.length) patch.unset(cleared);
    const updated = patch ? await patch.commit() : await writer.create({ ...existing, ...values, _id: draftId, _type: "recognition" });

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
    return { error: "Could not save the Recognition. Check Sanity write access and try again." };
  }

  revalidatePath("/desk/recognition");
  if (saved === "publish") updateTag(recognitionTag);
  redirect(`/desk/recognition/${encodeURIComponent(id)}?saved=${saved === intent ? saved : "publish-failed"}`);
}

export async function bulkRecognitionAction(intent: "publish" | "unpublish" | "delete", ids: string[]) {
  await requireAdmin();
  if (!recognitionWriteToken() || !["publish", "unpublish", "delete"].includes(intent) ||
      !Array.isArray(ids) || ids.length < 1 || ids.length > 10 ||
      !ids.every((id) => typeof id === "string" && validRecognitionId(id))) {
    return { changed: 0, failed: 0, incomplete: 0, error: "Recognition actions are unavailable." };
  }

  const writer = recognitionClient();
  const result = await bulkAdminDocuments(writer, intent, ids, (id) => getRecognitionVersions(id, writer),
    (draft) => !recognitionValidationError(draft, true),
    (doc) => ({ title: doc.title ?? "" }));
  if (result.changed) {
    revalidatePath("/desk/recognition");
    updateTag(recognitionTag);
  }
  return result;
}
