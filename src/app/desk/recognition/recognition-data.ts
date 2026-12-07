import "server-only";

import type { SanityDocument } from "@sanity/client";
import { client } from "@/sanity/lib/client";
import type { RecognitionRecord, RecognitionFields } from "./recognition-fields";

type RecognitionDocument = SanityDocument & RecognitionFields & Pick<RecognitionRecord, "logoUrl">;
type Versions = { published?: RecognitionDocument; draft?: RecognitionDocument };

export function recognitionWriteToken() {
  return process.env.SANITY_RECOGNITION_WRITE_TOKEN?.trim() || process.env.SANITY_SEO_WRITE_TOKEN?.trim();
}

export function recognitionClient() {
  const token = recognitionWriteToken();
  return client.withConfig({ useCdn: false, perspective: token ? "raw" : "published", ...(token ? { token } : {}) });
}

export function validRecognitionId(id: string) {
  return /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,119}$/.test(id) && !/^(drafts|versions)\./.test(id);
}

function recognitionEntry(id: string, { draft, published }: Versions): RecognitionRecord {
  const { title, issuer, category, issued, credentialUrl, tags, order, logoUrl } = (draft ?? published)!;
  return { id, title, issuer, category, issued, credentialUrl, tags, order, logoUrl,
    draftRevision: draft?._rev ?? null, publishedRevision: published?._rev ?? null };
}

export async function readRecognitionEntries() {
  const docs = await recognitionClient().fetch<RecognitionDocument[]>(
    '*[_type == "recognition" && !(_id in path("versions.**"))]{_id, _rev, title, issuer, category, tags, order, "logoUrl": coalesce(logo.asset->url, select(hideDefaultLogo == true => ""))}',
    {},
    { cache: "no-store" },
  );
  const versions = new Map<string, Versions>();
  for (const doc of docs) {
    const id = doc._id.replace(/^drafts\./, "");
    if (!validRecognitionId(id)) continue;
    const entry = versions.get(id) ?? {};
    if (id === doc._id) entry.published = doc;
    else entry.draft = doc;
    versions.set(id, entry);
  }
  return [...versions].map(([id, entry]) => recognitionEntry(id, entry))
    .sort((a, b) => (a.order ?? 100) - (b.order ?? 100) || a.id.localeCompare(b.id));
}

export async function getRecognitionVersions(id: string, writer = recognitionClient()) {
  const docs = await writer.fetch<RecognitionDocument[]>(
    '*[_type == "recognition" && _id in [$id, $draftId]]{..., "logoUrl": coalesce(logo.asset->url, select(hideDefaultLogo == true => ""))}',
    { id, draftId: `drafts.${id}` },
    { cache: "no-store" },
  );
  return { published: docs.find((doc) => doc._id === id), draft: docs.find((doc) => doc._id === `drafts.${id}`) };
}

export async function readRecognition(id: string) {
  if (!validRecognitionId(id)) return null;
  const versions = await getRecognitionVersions(id);
  return versions.draft || versions.published ? recognitionEntry(id, versions) : null;
}
