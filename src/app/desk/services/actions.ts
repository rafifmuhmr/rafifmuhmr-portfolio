"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { projectNarrativeText, readProjectNarrative } from "@/lib/project-narrative";
import { servicesTag } from "@/lib/get-service-content";
import { requireAdmin } from "../auth";
import { getServiceVersions, serviceClient, serviceWriteToken, validServiceId } from "./service-data";
import { serviceIcons, serviceLocales, type ServiceFields } from "./service-fields";

type Revision = { draft: string | null; published: string | null };
type Result = { error: string };

function incompleteServiceLocale({ title, description, deliverables }: ServiceFields) {
  const hasText = (value: unknown) => typeof value === "string" && Boolean(value.trim());
  return serviceLocales.find((locale) => {
    const items = deliverables?.[locale];
    return !hasText(title?.[locale]) || !hasText(description?.[locale]) ||
      !Array.isArray(items) || !items.length || !items.every(hasText);
  });
}

export async function saveService(target: { id: string; revision: Revision } | null, _previous: Result | null, data: FormData): Promise<Result> {
  await requireAdmin();
  if (!serviceWriteToken() || (target && !validServiceId(target.id))) return { error: "Service editing is unavailable." };
  const intent = data.get("intent");
  if (intent !== "draft" && intent !== "publish") return { error: "Choose Save draft or Publish." };

  const text = (value: FormDataEntryValue | null) => typeof value === "string" ? value.trim() : "";
  const title = Object.fromEntries(serviceLocales.map((locale) => [locale, text(data.get(`title.${locale}`))]));
  const description: NonNullable<ServiceFields["description"]> = {};
  const descriptionRich: NonNullable<ServiceFields["descriptionRich"]> = {};
  for (const locale of serviceLocales) {
    const document = readProjectNarrative(data.get(`narrative.description.${locale}`));
    if (!document) return { error: `Check Description (${locale.toUpperCase()}). Use the editor toolbar and valid links.` };
    description[locale] = projectNarrativeText(document).trim();
    if (description[locale]) descriptionRich[locale] = JSON.stringify(document);
  }
  const deliverables = Object.fromEntries(serviceLocales.map((locale) => [
    locale, data.getAll(`deliverables.${locale}`).map(text).filter(Boolean),
  ]));
  const icon = text(data.get("icon"));
  const order = Number(text(data.get("order")));
  if (!serviceIcons.some(({ value }) => value === icon)) return { error: "Choose a valid service icon." };
  if (!Number.isSafeInteger(order) || order < 1) return { error: "Enter a whole number of 1 or higher for the display order." };
  if (!title.en && !title.id) return { error: "Enter a service title in English or Indonesian." };
  const missingLocale = incompleteServiceLocale({ title, description, deliverables });
  if (intent === "publish" && missingLocale) {
    return { error: `Add a title, description, and at least one deliverable in ${missingLocale === "en" ? "English" : "Indonesian"} before publishing.` };
  }

  const id = target?.id ?? `service-${crypto.randomUUID()}`;
  const draftId = `drafts.${id}`;
  const changes = { title, description, descriptionRich, deliverables, icon, order, showDesignExamples: data.get("showDesignExamples") === "on" };

  let saved = intent;
  try {
    const writer = serviceClient();
    const { draft, published } = await getServiceVersions(id, writer);
    if (target && ((!draft && !published) || (draft?._rev ?? null) !== target.revision.draft ||
        (published?._rev ?? null) !== target.revision.published)) {
      return { error: "This service changed since you opened it. Reload before saving." };
    }
    const existing = Object.fromEntries(Object.entries(published ?? {}).filter(([key]) => !key.startsWith("_")));
    const updated = draft
      ? await writer.patch(draftId).ifRevisionId(draft._rev).set(changes).commit()
      : await writer.create({ ...existing, ...changes, _id: draftId, _type: "service" });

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
    return { error: "Could not save the service. Check Sanity write access and try again." };
  }

  revalidatePath("/desk/services");
  if (saved === "publish") updateTag(servicesTag);
  redirect(`/desk/services/${encodeURIComponent(id)}?saved=${saved === intent ? saved : "publish-failed"}`);
}

export async function bulkServiceAction(intent: "publish" | "unpublish" | "delete", ids: string[]) {
  await requireAdmin();
  if (!serviceWriteToken() || !["publish", "unpublish", "delete"].includes(intent) ||
      !Array.isArray(ids) || ids.length < 1 || ids.length > 10 ||
      !ids.every((id) => typeof id === "string" && validServiceId(id))) {
    return { changed: 0, failed: 0, incomplete: 0, error: "Service actions are unavailable." };
  }

  const writer = serviceClient();
  let changed = 0;
  let failed = 0;
  let incomplete = 0;
  for (const id of new Set(ids)) {
    try {
      const { draft, published } = await getServiceVersions(id, writer);
      if (intent === "publish" && draft) {
        if (incompleteServiceLocale(draft) || !Number.isSafeInteger(draft.order) || (draft.order ?? 0) < 1) {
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
          transaction.patch(doc._id, (patch) => patch.ifRevisionId(doc._rev).set({ title: doc.title ?? {} }));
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
  if (changed) {
    revalidatePath("/desk/services");
    updateTag(servicesTag);
  }
  return { changed, failed, incomplete };
}
