"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { projectNarrativeText, readProjectNarrative } from "@/lib/project-narrative";
import { faqTag } from "@/lib/get-service-content";
import { bulkAdminDocuments } from "../admin-bulk-documents";
import { requireAdmin } from "../auth";
import { getFaqVersions, faqClient, faqWriteToken, validFaqId } from "./faq-data";
import { faqLocales, type FaqFields } from "./faq-fields";

type Revision = { draft: string | null; published: string | null };
type Result = { error: string };

function incompleteFaqLocale({ question, answer }: FaqFields) {
  return faqLocales.find((locale) => !question?.[locale]?.trim() || !answer?.[locale]?.trim());
}

export async function saveFaq(target: { id: string; revision: Revision } | null, _previous: Result | null, data: FormData): Promise<Result> {
  await requireAdmin();
  if (!faqWriteToken() || (target && !validFaqId(target.id))) return { error: "FAQ editing is unavailable." };
  const intent = data.get("intent");
  if (intent !== "draft" && intent !== "publish") return { error: "Choose Save draft or Publish." };

  const text = (value: FormDataEntryValue | null) => typeof value === "string" ? value.trim() : "";
  const question = Object.fromEntries(faqLocales.map((locale) => [locale, text(data.get(`question.${locale}`))]));
  const answer: NonNullable<FaqFields["answer"]> = {};
  const answerRich: NonNullable<FaqFields["answerRich"]> = {};
  for (const locale of faqLocales) {
    const document = readProjectNarrative(data.get(`narrative.answer.${locale}`));
    if (!document) return { error: `Check Answer (${locale.toUpperCase()}). Use the editor toolbar and valid links.` };
    answer[locale] = projectNarrativeText(document).trim();
    if (answer[locale]) answerRich[locale] = JSON.stringify(document);
  }

  const order = Number(text(data.get("order")));
  if (!Number.isSafeInteger(order) || order < 1) return { error: "Enter a whole number of 1 or higher for the display order." };
  if (!question.en && !question.id) return { error: "Enter a question in English or Indonesian." };
  const missingLocale = incompleteFaqLocale({ question, answer });
  if (intent === "publish" && missingLocale) {
    return { error: `Add a question and answer in ${missingLocale === "en" ? "English" : "Indonesian"} before publishing.` };
  }

  const id = target?.id ?? `faq-${crypto.randomUUID()}`;
  const draftId = `drafts.${id}`;
  const changes = { question, answer, answerRich, order };

  let saved = intent;
  try {
    const writer = faqClient();
    const { draft, published } = await getFaqVersions(id, writer);
    if (target && ((!draft && !published) || (draft?._rev ?? null) !== target.revision.draft ||
        (published?._rev ?? null) !== target.revision.published)) {
      return { error: "This FAQ changed since you opened it. Reload before saving." };
    }
    const existing = Object.fromEntries(Object.entries(published ?? {}).filter(([key]) => !key.startsWith("_")));
    const updated = draft
      ? await writer.patch(draftId).ifRevisionId(draft._rev).set(changes).commit()
      : await writer.create({ ...existing, ...changes, _id: draftId, _type: "faq" });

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
    return { error: "Could not save the FAQ. Check Sanity write access and try again." };
  }

  revalidatePath("/desk/faqs");
  if (saved === "publish") updateTag(faqTag);
  redirect(`/desk/faqs/${encodeURIComponent(id)}?saved=${saved === intent ? saved : "publish-failed"}`);
}

export async function bulkFaqAction(intent: "publish" | "unpublish" | "delete", ids: string[]) {
  await requireAdmin();
  if (!faqWriteToken() || !["publish", "unpublish", "delete"].includes(intent) ||
      !Array.isArray(ids) || ids.length < 1 || ids.length > 10 ||
      !ids.every((id) => typeof id === "string" && validFaqId(id))) {
    return { changed: 0, failed: 0, incomplete: 0, error: "FAQ actions are unavailable." };
  }

  const writer = faqClient();
  const result = await bulkAdminDocuments(writer, intent, ids, (id) => getFaqVersions(id, writer),
    (draft) => !incompleteFaqLocale(draft) && Number.isSafeInteger(draft.order) && (draft.order ?? 0) >= 1,
    (doc) => ({ question: doc.question ?? {} }));
  if (result.changed) {
    revalidatePath("/desk/faqs");
    updateTag(faqTag);
  }
  return result;
}
