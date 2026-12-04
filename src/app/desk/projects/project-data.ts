import "server-only";

import type { SanityDocument } from "@sanity/client";
import { client } from "@/sanity/lib/client";
import type { EditableProject, ProjectSummary } from "./project-fields";

type ProjectDocument = SanityDocument & {
  title?: string;
  category?: string;
  year?: number;
};

type ProjectRow = Pick<ProjectDocument, "_id" | "_rev" | "title" | "category" | "year"> & {
  coverUrl: string | null;
};

export function projectWriteToken() {
  return process.env.SANITY_PROJECT_WRITE_TOKEN?.trim() || process.env.SANITY_SEO_WRITE_TOKEN?.trim();
}

const fields = '_id, _rev, title, category, year, "coverUrl": cover.asset->url';
const noStore = { cache: "no-store" } as const;

function projectClient(raw: boolean) {
  const token = projectWriteToken();
  return client.withConfig({
    useCdn: false,
    perspective: raw && token ? "raw" : "published",
    ...(token ? { token } : {}),
  });
}

export function validProjectId(id: string) {
  return /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,119}$/.test(id) && !/^(drafts|versions)\./.test(id);
}

function summarize(id: string, published: ProjectRow | undefined, draft: ProjectRow | undefined): ProjectSummary {
  const current = draft ?? published;
  return {
    id,
    title: current?.title ?? null,
    category: current?.category ?? null,
    year: current?.year ?? null,
    coverUrl: current?.coverUrl ?? null,
    published: Boolean(published),
    draft: Boolean(draft),
  };
}

export async function readProjects() {
  const rows = await projectClient(true).fetch<ProjectRow[]>(
    `*[_type == "project" && !(_id in path("versions.**"))]{${fields}}`,
    {},
    noStore,
  );
  const entries = new Map<string, { draft?: ProjectRow; published?: ProjectRow }>();
  for (const row of rows) {
    const id = row._id.replace(/^drafts\./, "");
    if (!validProjectId(id)) continue;
    const entry = entries.get(id) ?? {};
    if (row._id === id) entry.published = row;
    else entry.draft = row;
    entries.set(id, entry);
  }
  return [...entries].map(([id, { published, draft }]) => summarize(id, published, draft))
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || (a.title ?? "").localeCompare(b.title ?? ""));
}

export async function readProject(id: string): Promise<EditableProject | null> {
  if (!validProjectId(id)) return null;
  const rows = await projectClient(true).fetch<Array<ProjectRow & Omit<EditableProject, keyof ProjectSummary | "draftRevision" | "publishedRevision">>>(
    `*[_type == "project" && _id in [$id, $draftId]]{
      ${fields}, "slug": slug.current, platform, format, tool, featured, sourceUrl,
      subtitle, description, timeline, role, scope, overview, challenge, solution, reflection, narrative,
      tags, deliverables, process[]{_key, title, description}, gallery[]{_key, "url": asset->url}
    }`,
    { id, draftId: `drafts.${id}` },
    noStore,
  );
  const published = rows.find(({ _id }) => _id === id);
  const draft = rows.find(({ _id }) => _id === `drafts.${id}`);
  const current = draft ?? published;
  if (!current) return null;
  return {
    ...current,
    ...summarize(id, published, draft),
    draftRevision: draft?._rev ?? null,
    publishedRevision: published?._rev ?? null,
  };
}

export async function getProjectMutationContext(id: string) {
  const writer = projectClient(true);
  const rows = await writer.fetch<ProjectDocument[]>(
    '*[_type == "project" && _id in [$id, $draftId]]',
    { id, draftId: `drafts.${id}` },
    noStore,
  );
  return {
    writer,
    published: rows.find(({ _id }) => _id === id),
    draft: rows.find(({ _id }) => _id === `drafts.${id}`),
  };
}
