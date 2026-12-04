import "server-only";

import type { SanityDocument } from "@sanity/client";
import { client } from "@/sanity/lib/client";
import type { ServiceEntry, ServiceFields } from "./service-fields";

type ServiceDocument = SanityDocument & ServiceFields;
type Versions = { published?: ServiceDocument; draft?: ServiceDocument };

export function serviceWriteToken() {
  return process.env.SANITY_SERVICE_WRITE_TOKEN?.trim() || process.env.SANITY_SEO_WRITE_TOKEN?.trim();
}

export function serviceClient() {
  const token = serviceWriteToken();
  return client.withConfig({ useCdn: false, perspective: token ? "raw" : "published", ...(token ? { token } : {}) });
}

export function validServiceId(id: string) {
  return /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,119}$/.test(id) && !/^(drafts|versions)\./.test(id);
}

function serviceEntry(id: string, { draft, published }: Versions): ServiceEntry {
  const { title, description, descriptionRich, deliverables, icon, showDesignExamples, order } = (draft ?? published)!;
  return { id, title, description, descriptionRich, deliverables, icon, showDesignExamples, order,
    draftRevision: draft?._rev ?? null, publishedRevision: published?._rev ?? null };
}

export async function readServices() {
  const docs = await serviceClient().fetch<ServiceDocument[]>(
    '*[_type == "service" && !(_id in path("versions.**"))]{_id, _rev, title, order}',
    {},
    { cache: "no-store" },
  );
  const versions = new Map<string, Versions>();
  for (const doc of docs) {
    const id = doc._id.replace(/^drafts\./, "");
    if (!validServiceId(id)) continue;
    const entry = versions.get(id) ?? {};
    if (id === doc._id) entry.published = doc;
    else entry.draft = doc;
    versions.set(id, entry);
  }
  return [...versions].map(([id, entry]) => serviceEntry(id, entry))
    .sort((a, b) => (a.order ?? 100) - (b.order ?? 100) || a.id.localeCompare(b.id));
}

export async function getServiceVersions(id: string, writer = serviceClient()) {
  const docs = await writer.fetch<ServiceDocument[]>(
    '*[_type == "service" && _id in [$id, $draftId]]',
    { id, draftId: `drafts.${id}` },
    { cache: "no-store" },
  );
  return { published: docs.find((doc) => doc._id === id), draft: docs.find((doc) => doc._id === `drafts.${id}`) };
}

export async function readService(id: string) {
  if (!validServiceId(id)) return null;
  const versions = await getServiceVersions(id);
  return versions.draft || versions.published ? serviceEntry(id, versions) : null;
}
