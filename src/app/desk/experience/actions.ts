"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { experienceTag } from "@/lib/experience-content";
import { bulkAdminDocuments } from "../admin-bulk-documents";
import { logoByteLimit, logoTypes } from "../admin-logo-options";
import { requireAdmin } from "../auth";
import { serializeCompactMarkdown } from "@/lib/compact-markdown";
import { getExperienceVersions, experienceClient, experienceWriteToken, validExperienceId } from "./experience-data";
import { experienceLocales, experienceValidationError, logoFields, type LogoKey } from "./experience-fields";

type Revision = { draft: string | null; published: string | null };
type Result = { error: string };

export async function saveExperience(target: { id: string; revision: Revision } | null, _previous: Result | null, data: FormData): Promise<Result> {
  await requireAdmin();
  if (!experienceWriteToken() || (target && !validExperienceId(target.id))) return { error: "Work experience editing is unavailable." };
  const intent = data.get("intent");
  if (intent !== "draft" && intent !== "publish") return { error: "Choose Save draft or Publish." };

  const text = (value: FormDataEntryValue | null) => typeof value === "string" ? value.trim() : "";
  const localized = (name: string) => Object.fromEntries(experienceLocales.map((locale) => [locale, text(data.get(`${name}.${locale}`))]));
  const keys = data.getAll("position");
  if (!keys.every((key): key is string => typeof key === "string" && /^[\w-]{1,128}$/.test(key)) || new Set(keys).size !== keys.length) {
    return { error: "Reload and try again. The position list has invalid keys." };
  }
  const descriptions = new Map<string, Partial<Record<(typeof experienceLocales)[number], string>>>();
  for (const [index, key] of keys.entries()) {
    const description: Partial<Record<(typeof experienceLocales)[number], string>> = {};
    for (const locale of experienceLocales) {
      const value = serializeCompactMarkdown(data.get(`narrative.position.${key}.description.${locale}`));
      if (value === undefined) return { error: `Check the description for position ${index + 1} (${locale.toUpperCase()}).` };
      description[locale] = value;
    }
    descriptions.set(key, description);
  }
  const changes = {
    companyName: text(data.get("companyName")),
    companyWebsite: text(data.get("companyWebsite")) || undefined,
    location: text(data.get("location")) || undefined,
    isCurrentEmployer: data.get("isCurrentEmployer") === "on",
    order: Number(text(data.get("order"))),
    positions: keys.map((_key) => {
      const field = `position.${_key}`;
      const end = text(data.get(`${field}.end`));
      const icon = text(data.get(`${field}.icon`));
      return {
        _key, _type: "experiencePosition",
        start: text(data.get(`${field}.start`)),
        ...(end ? { end } : {}),
        ...(icon ? { icon } : {}),
        title: localized(`${field}.title`),
        employmentType: localized(`${field}.employmentType`),
        description: descriptions.get(_key),
        skills: Object.fromEntries(experienceLocales.map((locale) => [
          locale, data.getAll(`${field}.skills.${locale}`).map(text).filter(Boolean),
        ])),
      };
    }),
  };
  const error = experienceValidationError(changes, intent === "publish");
  if (error) return { error };

  const uploads = new Map<LogoKey, File>();
  for (const { key } of logoFields) {
    const file = data.get(key);
    if (file === null) continue;
    if (!(file instanceof File) || !file.size || !logoTypes.includes(file.type)) return { error: "Choose JPG, PNG, WebP, or SVG logos." };
    uploads.set(key, file);
  }
  if ([...uploads.values()].reduce((total, file) => total + file.size, 0) > logoByteLimit) {
    return { error: "Upload up to 4 MB of logos per save." };
  }

  const id = target?.id ?? `experience-${crypto.randomUUID()}`;
  const draftId = `drafts.${id}`;
  let saved = intent;
  try {
    const writer = experienceClient();
    const { draft, published } = await getExperienceVersions(id, writer);
    if (target && ((!draft && !published) || (draft?._rev ?? null) !== target.revision.draft ||
        (published?._rev ?? null) !== target.revision.published)) {
      return { error: "This Work experience changed since you opened it. Reload before saving." };
    }
    const fields: Record<string, unknown> = { ...changes };
    for (const { key } of logoFields) {
      const file = uploads.get(key);
      const hideDefault = key === "logo" ? "hideDefaultLogo" : "hideDefaultLogoDark";
      if (file) {
        const asset = await writer.assets.upload("image", Buffer.from(await file.arrayBuffer()), {
          filename: file.name,
          contentType: file.type,
        });
        fields[hideDefault] = undefined;
        fields[key] = { _type: "image", asset: { _type: "reference", _ref: asset._id } };
      } else if (data.get(`remove.${key}`) === "1") {
        fields[key] = undefined;
        fields[hideDefault] = true;
      }
    }
    const cleared = Object.keys(fields).filter((key) => fields[key] === undefined);
    const values = Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
    const existing = Object.fromEntries(Object.entries(published ?? {}).filter(([key]) =>
      !key.startsWith("_") && !cleared.includes(key) && key !== "logoUrl" && key !== "logoDarkUrl",
    ));
    const patch = draft && writer.patch(draftId).ifRevisionId(draft._rev).set(values);
    if (patch && cleared.length) patch.unset(cleared);
    const updated = patch ? await patch.commit() : await writer.create({ ...existing, ...values, _id: draftId, _type: "experience" });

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
    return { error: "Could not save the Work experience. Check Sanity write access and try again." };
  }

  revalidatePath("/desk/experience");
  if (saved === "publish") updateTag(experienceTag);
  redirect(`/desk/experience/${encodeURIComponent(id)}?saved=${saved === intent ? saved : "publish-failed"}`);
}

export async function bulkExperienceAction(intent: "publish" | "unpublish" | "delete", ids: string[]) {
  await requireAdmin();
  if (!experienceWriteToken() || !["publish", "unpublish", "delete"].includes(intent) ||
      !Array.isArray(ids) || ids.length < 1 || ids.length > 10 ||
      !ids.every((id) => typeof id === "string" && validExperienceId(id))) {
    return { changed: 0, failed: 0, incomplete: 0, error: "Work experience actions are unavailable." };
  }

  const writer = experienceClient();
  const result = await bulkAdminDocuments(writer, intent, ids, (id) => getExperienceVersions(id, writer),
    (draft) => !experienceValidationError(draft, true),
    (doc) => ({ companyName: doc.companyName ?? "" }));
  if (result.changed) {
    revalidatePath("/desk/experience");
    updateTag(experienceTag);
  }
  return result;
}
