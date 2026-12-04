import { projectNarrativeFields, type ProjectNarrative } from "@/lib/project-narrative";

export const projectLocales = ["en", "id"] as const;
export const projectCoverMaxBytes = 4 * 1024 * 1024;
export const projectUploadMaxBytes = projectCoverMaxBytes;
export const projectCategories = ["UI/UX Design", "Frontend Development", "Graphic Design"] as const;
export const projectPlatforms = ["Web", "Mobile"] as const;
export const projectFormats = [{ value: "socialMedia", label: "Social media" }] as const;
export const projectCoverTypes = ["image/jpeg", "image/png", "image/webp"];

export const projectCopyFields = [
  { key: "subtitle", label: "Subtitle", maxLength: 160 },
  { key: "description", label: "Description", maxLength: 1200, multiline: true },
  { key: "timeline", label: "Timeline" },
  { key: "role", label: "Role" },
  { key: "scope", label: "Scope" },
  ...projectNarrativeFields.map((key) => ({ key, label: key[0].toUpperCase() + key.slice(1), rich: true as const })),
] as const;

export type ProjectCopyField = (typeof projectCopyFields)[number]["key"];
export type ProjectLocale = (typeof projectLocales)[number];
export type LocalizedProjectCopy = Partial<Record<ProjectLocale, string>>;

export type ProjectSummary = {
  id: string;
  title: string | null;
  category: string | null;
  year: number | null;
  coverUrl: string | null;
  published: boolean;
  draft: boolean;
};

export type ProjectProcessStep = {
  _key: string;
  title?: LocalizedProjectCopy;
  description?: LocalizedProjectCopy;
};

export type ProjectGalleryImage = { _key: string; url: string | null };

export type EditableProject = ProjectSummary & Partial<Record<ProjectCopyField, LocalizedProjectCopy | null>> & {
  narrative?: ProjectNarrative;
  slug?: string;
  platform?: string;
  format?: string;
  tool?: string;
  featured?: boolean;
  sourceUrl?: string;
  tags?: Partial<Record<ProjectLocale, string[]>>;
  deliverables?: Partial<Record<ProjectLocale, string[]>>;
  process?: ProjectProcessStep[];
  gallery?: ProjectGalleryImage[];
  draftRevision: string | null;
  publishedRevision: string | null;
};
