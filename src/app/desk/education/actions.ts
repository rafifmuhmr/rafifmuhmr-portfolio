"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { educationTag } from "@/lib/education-content";
import { bulkAdminDocuments } from "../admin-bulk-documents";
import { logoByteLimit, logoTypes } from "../admin-logo-options";
import { requireAdmin } from "../auth";
import { serializeCompactMarkdown } from "@/lib/compact-markdown";
import { getEducationVersions, educationClient, educationWriteToken, validEducationId } from "./education-data";
import { educationLocales, educationValidationError, educationCopy, type EducationFields } from "./education-fields";

type Revision = { draft: string | null; published: string | null };
type Result = { error: string };

export async function saveEducation(target: { id: string; revision: Revision } | null, _previous: Result | null, data: FormData): Promise<Result> {
  await requireAdmin();
  if (!educationWriteToken() || (target && !validEducationId(target.id))) return { error: "Education editing is unavailable." };
  const intent = data.get("intent");
  if (intent !== "draft" && intent !== "publish") return { error: "Choose Save draft or Publish." };

  const text = (value: FormDataEntryValue | null) => typeof value === "string" ? value.trim() : "";
  const localized = (name: string) => Object.fromEntries(
    educationLocales.map((locale) => [locale, text(data.get(`${name}.${locale}`))]).filter(([, value]) => value),
  );
  const description: NonNullable<EducationFields["description"]> = {};
  for (const locale of educationLocales) {
    const value = serializeCompactMarkdown(data.get(`narrative.description.${locale}`));
    if (value === undefined) return { error: `Check Description (${locale.toUpperCase()}).` };
    description[locale] = value;
  }
  const changes = {
    school: text(data.get("school")),
    website: text(data.get("website")) || undefined,
    order: Number(text(data.get("order"))),
    start: text(data.get("start")),
    end: text(data.get("end")),
    ...Object.fromEntries(educationCopy.map(({ key }) => [key, localized(key)])),
    description,
    skills: Object.fromEntries(educationLocales.map((locale) => [locale, data.getAll(`skills.${locale}`).map(text).filter(Boolean)])),
  };
  const error = educationValidationError(changes, intent === "publish");
  if (error) return { error };

  const logo = data.get("logo");
  if (logo !== null && (!(logo instanceof File) || !logo.size || logo.size > logoByteLimit || !logoTypes.includes(logo.type))) {
    return { error: "Choose a JPG, PNG, WebP, or SVG logo up to 4 MB." };
  }
  const id = target?.id ?? `education-${crypto.randomUUID()}`;
  const draftId = `drafts.${id}`;
  let saved = intent;
  try {
    const writer = educationClient();
    const { draft, published } = await getEducationVersions(id, writer);
    if (target && ((!draft && !published) || (draft?._rev ?? null) !== target.revision.draft ||
        (published?._rev ?? null) !== target.revision.published)) {
      return { error: "This Education changed since you opened it. Reload before saving." };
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
    const updated = patch ? await patch.commit() : await writer.create({ ...existing, ...values, _id: draftId, _type: "education" });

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
    return { error: "Could not save the Education. Check Sanity write access and try again." };
  }

  revalidatePath("/desk/education");
  if (saved === "publish") updateTag(educationTag);
  redirect(`/desk/education/${encodeURIComponent(id)}?saved=${saved === intent ? saved : "publish-failed"}`);
}

export async function bulkEducationAction(intent: "publish" | "unpublish" | "delete", ids: string[]) {
  await requireAdmin();
  if (!educationWriteToken() || !["publish", "unpublish", "delete"].includes(intent) ||
      !Array.isArray(ids) || ids.length < 1 || ids.length > 10 ||
      !ids.every((id) => typeof id === "string" && validEducationId(id))) {
    return { changed: 0, failed: 0, incomplete: 0, error: "Education actions are unavailable." };
  }

  const writer = educationClient();
  const result = await bulkAdminDocuments(writer, intent, ids, (id) => getEducationVersions(id, writer),
    (draft) => !educationValidationError(draft, true),
    (doc) => ({ school: doc.school ?? "" }));
  if (result.changed) {
    revalidatePath("/desk/education");
    updateTag(educationTag);
  }
  return result;
}
