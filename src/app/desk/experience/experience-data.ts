import "server-only";

import type { SanityDocument } from "@sanity/client";
import { client } from "@/sanity/lib/client";
import type { ExperienceEntry, ExperienceFields } from "./experience-fields";

type ExperienceDocument = SanityDocument & ExperienceFields & Pick<ExperienceEntry, "logoUrl" | "logoDarkUrl">;
type Versions = { published?: ExperienceDocument; draft?: ExperienceDocument };

export function experienceWriteToken() {
  return process.env.SANITY_EXPERIENCE_WRITE_TOKEN?.trim() || process.env.SANITY_SEO_WRITE_TOKEN?.trim();
}

export function experienceClient() {
  const token = experienceWriteToken();
  return client.withConfig({ useCdn: false, perspective: token ? "raw" : "published", ...(token ? { token } : {}) });
}

export function validExperienceId(id: string) {
  return /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,119}$/.test(id) && !/^(drafts|versions)\./.test(id);
}

function experienceEntry(id: string, { draft, published }: Versions): ExperienceEntry {
  const { companyName, companyWebsite, location, isCurrentEmployer, order, positions, logoUrl, logoDarkUrl } = (draft ?? published)!;
  return { id, companyName, companyWebsite, location, isCurrentEmployer, order, positions, logoUrl, logoDarkUrl,
    draftRevision: draft?._rev ?? null, publishedRevision: published?._rev ?? null };
}

export async function readExperiences() {
  const docs = await experienceClient().fetch<ExperienceDocument[]>(
    '*[_type == "experience" && !(_id in path("versions.**"))]{_id, _rev, companyName, order, positions[]{title}, "logoUrl": coalesce(logo.asset->url, select(hideDefaultLogo == true => "")), "logoDarkUrl": coalesce(logoDark.asset->url, select(hideDefaultLogoDark == true => ""))}',
    {},
    { cache: "no-store" },
  );
  const versions = new Map<string, Versions>();
  for (const doc of docs) {
    const id = doc._id.replace(/^drafts\./, "");
    if (!validExperienceId(id)) continue;
    const entry = versions.get(id) ?? {};
    if (id === doc._id) entry.published = doc;
    else entry.draft = doc;
    versions.set(id, entry);
  }
  return [...versions].map(([id, entry]) => experienceEntry(id, entry))
    .sort((a, b) => (a.order ?? 100) - (b.order ?? 100) || a.id.localeCompare(b.id));
}

export async function getExperienceVersions(id: string, writer = experienceClient()) {
  const docs = await writer.fetch<ExperienceDocument[]>(
    '*[_type == "experience" && _id in [$id, $draftId]]{..., "logoUrl": coalesce(logo.asset->url, select(hideDefaultLogo == true => "")), "logoDarkUrl": coalesce(logoDark.asset->url, select(hideDefaultLogoDark == true => ""))}',
    { id, draftId: `drafts.${id}` },
    { cache: "no-store" },
  );
  return { published: docs.find((doc) => doc._id === id), draft: docs.find((doc) => doc._id === `drafts.${id}`) };
}

export async function readExperience(id: string) {
  if (!validExperienceId(id)) return null;
  const versions = await getExperienceVersions(id);
  return versions.draft || versions.published ? experienceEntry(id, versions) : null;
}
