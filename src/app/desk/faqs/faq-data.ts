import "server-only";

import type { SanityDocument } from "@sanity/client";
import { client } from "@/sanity/lib/client";
import type { FaqEntry, FaqFields } from "./faq-fields";

type FaqDocument = SanityDocument & FaqFields;
type Versions = { published?: FaqDocument; draft?: FaqDocument };

export function faqWriteToken() {
  return process.env.SANITY_FAQ_WRITE_TOKEN?.trim() || process.env.SANITY_SEO_WRITE_TOKEN?.trim();
}

export function faqClient() {
  const token = faqWriteToken();
  return client.withConfig({ useCdn: false, perspective: token ? "raw" : "published", ...(token ? { token } : {}) });
}

export function validFaqId(id: string) {
  return /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,119}$/.test(id) && !/^(drafts|versions)\./.test(id);
}

function faqEntry(id: string, { draft, published }: Versions): FaqEntry {
  const { question, answer, answerRich, order } = (draft ?? published)!;
  return { id, question, answer, answerRich, order,
    draftRevision: draft?._rev ?? null, publishedRevision: published?._rev ?? null };
}

export async function readFaqs() {
  const docs = await faqClient().fetch<FaqDocument[]>(
    '*[_type == "faq" && !(_id in path("versions.**"))]{_id, _rev, question, order}',
    {},
    { cache: "no-store" },
  );
  const versions = new Map<string, Versions>();
  for (const doc of docs) {
    const id = doc._id.replace(/^drafts\./, "");
    if (!validFaqId(id)) continue;
    const entry = versions.get(id) ?? {};
    if (id === doc._id) entry.published = doc;
    else entry.draft = doc;
    versions.set(id, entry);
  }
  return [...versions].map(([id, entry]) => faqEntry(id, entry))
    .sort((a, b) => (a.order ?? 100) - (b.order ?? 100) || a.id.localeCompare(b.id));
}

export async function getFaqVersions(id: string, writer = faqClient()) {
  const docs = await writer.fetch<FaqDocument[]>(
    '*[_type == "faq" && _id in [$id, $draftId]]',
    { id, draftId: `drafts.${id}` },
    { cache: "no-store" },
  );
  return { published: docs.find((doc) => doc._id === id), draft: docs.find((doc) => doc._id === `drafts.${id}`) };
}

export async function readFaq(id: string) {
  if (!validFaqId(id)) return null;
  const versions = await getFaqVersions(id);
  return versions.draft || versions.published ? faqEntry(id, versions) : null;
}
