import "server-only";

import type { SanityDocument } from "@sanity/client";
import { client } from "@/sanity/lib/client";
import type { EducationEntry, EducationFields } from "./education-fields";

type EducationDocument = SanityDocument & EducationFields & Pick<EducationEntry, "logoUrl">;
type Versions = { published?: EducationDocument; draft?: EducationDocument };

export function educationWriteToken() {
  return process.env.SANITY_EDUCATION_WRITE_TOKEN?.trim() || process.env.SANITY_SEO_WRITE_TOKEN?.trim();
}

export function educationClient() {
  const token = educationWriteToken();
  return client.withConfig({ useCdn: false, perspective: token ? "raw" : "published", ...(token ? { token } : {}) });
}

export function validEducationId(id: string) {
  return /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,119}$/.test(id) && !/^(drafts|versions)\./.test(id);
}

function educationEntry(id: string, { draft, published }: Versions): EducationEntry {
  const { school, website, order, start, end, level, degree, fieldOfStudy, description, skills, logoUrl } = (draft ?? published)!;
  return { id, school, website, order, start, end, level, degree, fieldOfStudy, description, skills, logoUrl,
    draftRevision: draft?._rev ?? null, publishedRevision: published?._rev ?? null };
}

export async function readEducationEntries() {
  const docs = await educationClient().fetch<EducationDocument[]>(
    '*[_type == "education" && !(_id in path("versions.**"))]{_id, _rev, school, order, degree, fieldOfStudy, "logoUrl": coalesce(logo.asset->url, select(hideDefaultLogo == true => ""))}',
    {},
    { cache: "no-store" },
  );
  const versions = new Map<string, Versions>();
  for (const doc of docs) {
    const id = doc._id.replace(/^drafts\./, "");
    if (!validEducationId(id)) continue;
    const entry = versions.get(id) ?? {};
    if (id === doc._id) entry.published = doc;
    else entry.draft = doc;
    versions.set(id, entry);
  }
  return [...versions].map(([id, entry]) => educationEntry(id, entry))
    .sort((a, b) => (a.order ?? 100) - (b.order ?? 100) || a.id.localeCompare(b.id));
}

export async function getEducationVersions(id: string, writer = educationClient()) {
  const docs = await writer.fetch<EducationDocument[]>(
    '*[_type == "education" && _id in [$id, $draftId]]{..., "logoUrl": coalesce(logo.asset->url, select(hideDefaultLogo == true => ""))}',
    { id, draftId: `drafts.${id}` },
    { cache: "no-store" },
  );
  return { published: docs.find((doc) => doc._id === id), draft: docs.find((doc) => doc._id === `drafts.${id}`) };
}

export async function readEducation(id: string) {
  if (!validEducationId(id)) return null;
  const versions = await getEducationVersions(id);
  return versions.draft || versions.published ? educationEntry(id, versions) : null;
}
