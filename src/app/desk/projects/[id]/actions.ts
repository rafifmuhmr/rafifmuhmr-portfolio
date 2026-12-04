"use server";

import { revalidatePath, updateTag } from "next/cache";
import { workProjectsTag } from "@/lib/get-work-projects";
import { redirect } from "next/navigation";
import { requireAdmin } from "../../auth";
import { getProjectMutationContext, projectWriteToken, validProjectId } from "../project-data";
import { projectCategories, projectCopyFields, projectLocales, projectPlatforms } from "../project-fields";
import { parseProjectInput } from "../project-input";
import type { SanityClient } from "@sanity/client";

type SaveResult = { error: string } | null;
type ProjectRevision = { draft: string | null; published: string | null };

function canPublish(project: Record<string, unknown>) {
  const hasText = (value: unknown) => typeof value === "string" && Boolean(value.trim());
  const localized = (value: unknown, check: (entry: unknown) => boolean) =>
    !!value && typeof value === "object" && projectLocales.every((locale) => check((value as Record<string, unknown>)[locale]));

  const slug = project.slug as { current?: unknown } | undefined;
  const cover = project.cover as { asset?: { _ref?: unknown } } | undefined;
  const sourceUrl = project.sourceUrl;
  if (!hasText(project.title) || !hasText(slug?.current) || !hasText(cover?.asset?._ref) ||
      typeof sourceUrl !== "string" || !URL.canParse(sourceUrl) ||
      !["https:", "http:"].includes(new URL(sourceUrl).protocol) ||
      !projectCategories.some((option) => option === project.category) ||
      !projectPlatforms.some((option) => option === project.platform) ||
      typeof project.year !== "number" || !Number.isInteger(project.year) || project.year < 1900) return false;
  return projectCopyFields.every(({ key }) => localized(project[key], hasText)) &&
    localized(project.deliverables, (entry) => Array.isArray(entry) && entry.every(hasText)) &&
    Array.isArray(project.process) && project.process.every((step) =>
      !!step && localized(step.title, hasText) && localized(step.description, hasText));
}

async function slugInUse(writer: SanityClient, id: string, slug: string) {
  return writer.fetch<boolean>(
    'defined(*[_type == "project" && slug.current == $slug && !(_id in [$id, $draftId]) && !(_id in path("versions.**"))][0]._id)',
    { id, draftId: `drafts.${id}`, slug },
    { cache: "no-store" },
  );
}

async function uploadImage(writer: SanityClient, file: File) {
  const asset = await writer.assets.upload("image", Buffer.from(await file.arrayBuffer()), {
    filename: file.name,
    contentType: file.type,
  });
  return { _type: "image", asset: { _type: "reference", _ref: asset._id } };
}

export async function saveProject(projectId: string | null, revision: ProjectRevision | null, _previous: SaveResult, data: FormData): Promise<SaveResult> {
  await requireAdmin();
  const id = projectId ?? crypto.randomUUID();
  if (!validProjectId(id) || !projectWriteToken()) return { error: "Project editing is unavailable." };

  const intent = data.get("intent");
  if (intent !== "draft" && intent !== "publish") return { error: "Choose Save draft or Publish." };

  let input: ReturnType<typeof parseProjectInput>;
  try {
    input = parseProjectInput(data, id);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Check the project fields and try again." };
  }
  const { changes, slug, cover, removeCover, galleryKeys, galleryUploads } = input;
  const draftId = `drafts.${id}`;
  let publishFailed = false;
  try {
    const { writer, published, draft } = await getProjectMutationContext(id);
    const current = draft ?? published;
    if (revision && (!current || (draft?._rev ?? null) !== revision.draft || (published?._rev ?? null) !== revision.published)) {
      return { error: "This project changed since you opened it. Reload and try again." };
    }

    if (await slugInUse(writer, id, slug)) return { error: "This slug is already used by another project." };

    const gallery = Array.isArray(current?.gallery) ? current.gallery : [];
    const galleryByKey = new Map(gallery.map((image) => [image._key, image]));
    if (galleryKeys.some((key) => !galleryByKey.has(key))) {
      return { error: "This gallery changed since you opened the project. Reload and try again." };
    }

    const coverForValidation = cover ? { asset: { _ref: "pending" } } : removeCover ? undefined : current?.cover;
    if (intent === "publish" && !canPublish({ ...current, ...changes, cover: coverForValidation })) {
      return { error: "Complete the category, platform, year, external URL, cover, and required text in both languages before publishing. You can save an incomplete draft." };
    }

    if (cover) changes.cover = await uploadImage(writer, cover);
    else if (removeCover) changes.cover = undefined;
    const images = galleryKeys.map((key) => galleryByKey.get(key));
    for (const file of galleryUploads) {
      images.push({ ...await uploadImage(writer, file), _key: crypto.randomUUID() });
    }

    changes.gallery = images;
    const cleared = Object.keys(changes).filter((key) => changes[key] === undefined);
    const values = Object.fromEntries(Object.entries(changes).filter(([, value]) => value !== undefined));
    const fields = Object.fromEntries(Object.entries(current ?? {}).filter(([key]) => !key.startsWith("_") && !cleared.includes(key)));
    const patch = draft && writer.patch(draftId).ifRevisionId(draft._rev).set(values);
    if (patch && cleared.length) patch.unset(cleared);
    const updated = patch
      ? await patch.commit()
      : await writer.create({ ...fields, ...values, _id: draftId, _type: "project" });

    if (intent === "publish") {
      try {
        if (canPublish(updated)) {
          await writer.action({
            actionType: "sanity.action.document.publish",
            draftId,
            ifDraftRevisionId: updated._rev,
            publishedId: id,
            ...(published ? { ifPublishedRevisionId: published._rev } : {}),
          });
        } else {
          publishFailed = true;
        }
      } catch {
        publishFailed = true;
      }
    }
  } catch {
    return { error: "Could not save the project. Check Sanity write access or reload and try again." };
  }

  revalidatePath("/desk/projects");
  if (intent === "publish" && !publishFailed) {
    updateTag(workProjectsTag);
    revalidatePath("/sitemap.xml");
  }

  const status = publishFailed ? "publish-failed" : intent;
  redirect(`/desk/projects/${encodeURIComponent(id)}?saved=${status}`);
}

export async function bulkProjectAction(intent: "publish" | "unpublish" | "delete", ids: string[]) {
  await requireAdmin();
  if (!projectWriteToken() || !["publish", "unpublish", "delete"].includes(intent) ||
      !Array.isArray(ids) || ids.length < 1 || ids.length > 10 ||
      !ids.every((id) => typeof id === "string" && validProjectId(id))) {
    return { changed: 0, failed: 0, incomplete: 0, error: "Project actions are unavailable." };
  }

  let changed = 0;
  let failed = 0;
  let incomplete = 0;
  for (const id of new Set(ids)) {
    try {
      const { writer, published, draft } = await getProjectMutationContext(id);
      if (intent === "publish" && draft) {
        if (!canPublish(draft) || await slugInUse(writer, id, draft.slug.current)) {
          incomplete++;
          continue;
        }
        await writer.action({
          actionType: "sanity.action.document.publish",
          draftId: draft._id,
          ifDraftRevisionId: draft._rev,
          publishedId: id,
          ...(published ? { ifPublishedRevisionId: published._rev } : {}),
        });
      } else if (intent === "unpublish" && published) {
        await writer.action({
          actionType: "sanity.action.document.unpublish",
          draftId: `drafts.${id}`,
          publishedId: id,
        });
      } else if (intent === "delete" && (published || draft)) {
        const transaction = writer.transaction();
        for (const document of [published, draft]) {
          if (!document) continue;
          transaction.patch(document._id, (patch) => patch.ifRevisionId(document._rev).set({ title: document.title ?? "" }));
          transaction.delete(document._id);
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
    revalidatePath("/desk/projects");
    updateTag(workProjectsTag);
    revalidatePath("/sitemap.xml");
  }
  return { changed, failed, incomplete };
}
