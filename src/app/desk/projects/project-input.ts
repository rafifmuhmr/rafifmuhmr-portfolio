import { projectNarrativeText, readProjectNarrative, type ProjectNarrative } from "@/lib/project-narrative";
import {
  projectCategories, projectCopyFields, projectCoverMaxBytes, projectCoverTypes,
  projectFormats, projectLocales, projectPlatforms, projectUploadMaxBytes,
} from "./project-fields";

export function parseProjectInput(data: FormData, id: string) {
  const value = (key: string) => String(data.get(key) ?? "").trim();
  const title = value("title");
  if (!title || title.length > 120) throw new Error("Enter a project title of up to 120 characters.");

  const slug = value("slug") || (title.normalize("NFKD").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").slice(0, 80).replace(/^-|-$/g, "") || "project") + "-" + id.slice(0, 8);
  if (slug.length > 96 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("Use lowercase letters, numbers, and hyphens in the slug.");
  }

  const category = value("category");
  const platform = value("platform");
  const format = value("format");
  const year = value("year") ? Number(value("year")) : undefined;
  const sourceUrl = value("sourceUrl");
  if (category && !projectCategories.some((option) => option === category)) throw new Error("Choose a valid category.");
  if (platform && !projectPlatforms.some((option) => option === platform)) throw new Error("Choose a valid platform.");
  if (format && !projectFormats.some((option) => option.value === format)) throw new Error("Choose a valid format.");
  if (year !== undefined && (!Number.isInteger(year) || year < 1900)) throw new Error("Enter a whole year of 1900 or later.");
  if (sourceUrl && (!URL.canParse(sourceUrl) || !["http:", "https:"].includes(new URL(sourceUrl).protocol))) {
    throw new Error("Enter an external project URL starting with https:// or http://.");
  }

  const localized = (read: (locale: (typeof projectLocales)[number]) => unknown) =>
    Object.fromEntries(projectLocales.map((locale) => [locale, read(locale)]));
  const changes: Record<string, unknown> = {
    title, slug: { _type: "slug", current: slug }, category: category || undefined,
    platform: platform || undefined, format: format || undefined, year, sourceUrl: sourceUrl || undefined,
    tool: value("tool") || undefined, featured: value("featured") === "on",
  };
  const narrative: ProjectNarrative = {};
  for (const field of projectCopyFields) {
    if ("rich" in field) {
      const documents: Partial<Record<(typeof projectLocales)[number], string>> = {};
      changes[field.key] = localized((locale) => {
        const document = readProjectNarrative(data.get(`narrative.${field.key}.${locale}`));
        if (!document) throw new Error(`Check ${field.label} (${locale.toUpperCase()}). Use the editor toolbar and valid links.`);
        const text = projectNarrativeText(document).trim();
        if (text) documents[locale] = JSON.stringify(document);
        return text;
      });
      narrative[field.key] = documents;
      continue;
    }
    changes[field.key] = localized((locale) => {
      const text = value(`${field.key}.${locale}`);
      if ("maxLength" in field && text.length > field.maxLength) {
        throw new Error(`${field.label} must be at most ${field.maxLength} characters.`);
      }
      return text;
    });
  }
  changes.narrative = narrative;
  for (const field of ["tags", "deliverables"]) {
    changes[field] = localized((locale) => data.getAll(`${field}.${locale}`)
      .map((item) => typeof item === "string" ? item.trim() : "").filter(Boolean));
  }

  function readKeys(field: string) {
    const keys = data.getAll(field);
    if (keys.some((key) => typeof key !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(key)) ||
        new Set(keys).size !== keys.length) {
      throw new Error("The project contains invalid or duplicate list items.");
    }
    return keys as string[];
  }
  const processKeys = readKeys("processKey");
  changes.process = processKeys.map((_key) => ({
    _key, _type: "processStep",
    title: localized((locale) => value(`process.${_key}.title.${locale}`)),
    description: localized((locale) => value(`process.${_key}.description.${locale}`)),
  }));

  const cover = data.get("cover");
  const galleryUploads = data.getAll("galleryUpload");
  const files = [...galleryUploads, ...(cover === null ? [] : [cover])];
  if (files.some((file) => !(file instanceof File) || !file.size ||
      !projectCoverTypes.includes(file.type) || file.size > projectCoverMaxBytes)) {
    throw new Error("Choose JPG, PNG, or WebP images up to 4 MB each.");
  }
  if ((files as File[]).reduce((total, file) => total + file.size, 0) > projectUploadMaxBytes) {
    throw new Error("Upload up to 4 MB of new images per save. Save a draft before adding the next batch.");
  }

  return { changes, slug, removeCover: value("removeCover") === "1", cover: cover as File | null, galleryUploads: galleryUploads as File[], galleryKeys: readKeys("galleryKey") };
}
