"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { readBiographyDocument, validateFullBiography } from "@/lib/about-biography";
import { slugFromTitle } from "@/lib/content-slug";
import { blogParagraphs } from "@/lib/blog-rich-content";
import { bulkAdminDocuments } from "../admin-bulk-documents";
import { requireAdmin } from "../auth";
import { blogClient, blogPath, blogWriteToken, getBlogVersions, readBlogArticle, validBlogId } from "./data";

const locales = ["en", "id"] as const;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const imageTypes = ["image/jpeg", "image/png", "image/webp"];

function isWebUrl(value: string | undefined) {
  try { return ["http:", "https:"].includes(new URL(value ?? "").protocol); }
  catch { return false; }
}

export async function saveBlogArticle(id: string, revision: string, _previous: { error: string } | null, form: FormData) {
  await requireAdmin();
  if (!validBlogId(id) || !blogWriteToken()) return { error: "Blog editing is unavailable." };

  const localized = (field: string) => ({
    en: String(form.get(`${field}.en`) ?? "").trim(),
    id: String(form.get(`${field}.id`) ?? "").trim(),
  });

  let savingDraft: boolean;
  let slug: string;
  let affectedSlugs: string[];
  try {
    const article = await readBlogArticle(id);
    if (article?._rev !== revision) return { error: "This article changed. Reload it before saving." };
    savingDraft = article.draft || form.get("intent") === "draft";
    const writer = blogClient();
    const read = (key: string) => String(form.get(key) ?? "").trim();
    slug = read("slug") || (article.published ? article.slug : slugFromTitle(read("title.en"), 160) || article.slug);
    const slugId = read("slugId") || article.slugId || slugFromTitle(read("title.id"), 160) || slug;
    const currentSlugs = [slug, slugId];
    if (currentSlugs.some((value) => !value || value.length > 160 || !slugPattern.test(value))) {
      return { error: "Use lowercase letters, numbers, and hyphens for both slugs." };
    }
    const date = read("date");
    const parsedDate = new Date(`${date}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(parsedDate.getTime())
      || parsedDate.toISOString().slice(0, 10) !== date) return { error: "Enter a valid publication date." };

    const previousSlugs = [...new Set([...(article.previousSlugs ?? []), article.slug, article.slugId]
      .filter((value): value is string => typeof value === "string" && value.length > 0 && !currentSlugs.includes(value)))];
    affectedSlugs = [...new Set([...currentSlugs, ...previousSlugs])];
    if (await writer.withConfig({ perspective: "raw" }).fetch<boolean>(
      `defined(*[_type == "blogArticle" && !(_id in [$id, $draftId]) && !(_id in path("versions.**"))
        && (slug.current in $slugs || slugId.current in $slugs || count(previousSlugs[@ in $slugs]) > 0)][0]._id)`,
      { id, draftId: `drafts.${id}`, slugs: affectedSlugs }, { cache: "no-store" },
    )) return { error: "Another article already uses one of these slugs." };

    const coverAlt = localized("coverAlt");
    const file = form.get("cover");
    if (file instanceof File && (file.size > 4 * 1024 * 1024 || !imageTypes.includes(file.type))) {
      return { error: "Choose a JPG, PNG, or WebP cover up to 4 MB." };
    }
    const removeCover = form.get("removeCover") === "1" && !(file instanceof File && file.size);
    if (removeCover && !savingDraft) return { error: "Add a replacement cover before updating the published article." };
    if (locales.some((locale) => coverAlt[locale].length > 300
      || (!savingDraft && (article.cover?.asset?._ref || file instanceof File) && !coverAlt[locale]))) {
      return { error: "Enter cover alt text in both languages, up to 300 characters." };
    }

    const referenceKeys = form.getAll("reference");
    if (referenceKeys.length > 100 || referenceKeys.some((key) => typeof key !== "string" || !/^[\w-]{1,128}$/.test(key))
      || new Set(referenceKeys).size !== referenceKeys.length) return { error: "Invalid reference list." };
    const references = referenceKeys.map((key) => ({
      _type: "articleReference", _key: String(key), title: read(`reference.${key}.title`), url: read(`reference.${key}.url`),
    }));
    if (references.some(({ title, url }) => !title || title.length > 200 || url.length > 2048 || !isWebUrl(url))) {
      return { error: "Enter a title and an HTTP or HTTPS link for each reference." };
    }
    const title = localized("title");
    const category = localized("category");
    const description = localized("description");
    if (locales.some((locale) => (!savingDraft && (!title[locale] || !category[locale] || !description[locale]))
      || title[locale].length > 200 || category[locale].length > 100 || description[locale].length > 1000)) {
      return { error: "Enter a title, category, and description within the field limits in both languages." };
    }

    const sectionKeys = form.getAll("section");
    if (!sectionKeys.length || sectionKeys.length > 100
      || sectionKeys.some((key) => typeof key !== "string" || !/^[\w-]{1,128}$/.test(key))
      || new Set(sectionKeys).size !== sectionKeys.length) return { error: "Add between 1 and 100 valid sections." };
    const anchors = sectionKeys.map((key) => read(`section.${key}.id`));
    if (anchors.some((anchor) => anchor === "references" || anchor.length > 160 || !slugPattern.test(anchor))
      || new Set(anchors).size !== anchors.length) return { error: "Use a unique anchor for each section. The anchor ‘references’ is reserved." };
    const sections = sectionKeys.map((key, index) => {
      const section = article.sections?.find((item) => (item._key ?? item.id) === key);
      const sectionTitle = localized(`section.${key}.title`);
      if (locales.some((locale) => (!savingDraft && !sectionTitle[locale]) || sectionTitle[locale].length > 200)) {
        throw new TypeError(`Enter a valid title for section ${index + 1} in both languages.`);
      }
      const content = localized(`section.${key}.content`);
      const paragraphs = { en: section?.paragraphs?.en ?? [], id: section?.paragraphs?.id ?? [] };
      for (const locale of locales) {
        if (!content[locale]) continue;
        const document = readBiographyDocument(content[locale]);
        if (savingDraft && document?.content?.every((node) => node.type === "paragraph" && !node.content?.length)) {
          content[locale] = '{"type":"doc","content":[{"type":"paragraph"}]}';
          paragraphs[locale] = [];
          continue;
        }
        try {
          validateFullBiography(content[locale], 30_000);
        } catch {
          throw new TypeError(`Check the content of section ${index + 1} (${locale.toUpperCase()}). It must be valid and nonempty.`);
        }
        paragraphs[locale] = blogParagraphs(document!);
      }
      if (!savingDraft && locales.some((locale) => !paragraphs[locale].some((text) => text.trim()))) {
        throw new TypeError(`Check the content of section ${index + 1}. Add text in both languages.`);
      }
      return {
        ...section, _key: String(key), _type: "articleSection", id: anchors[index], title: { ...section?.title, ...sectionTitle }, paragraphs: { ...section?.paragraphs, ...paragraphs },
        richContent: { ...section?.richContent, ...Object.fromEntries(locales.filter((locale) => content[locale]).map((locale) => [locale, content[locale]])) },
      };
    });

    let cover = removeCover ? undefined : article.cover;
    if (file instanceof File && file.size) {
      const asset = await writer.assets.upload("image", Buffer.from(await file.arrayBuffer()), {
        filename: file.name, contentType: file.type,
      });
      cover = { _type: "image", asset: { _type: "reference", _ref: asset._id } } as typeof cover;
    }
    const changes = {
      title: { ...article.title, ...title }, category: { ...article.category, ...category },
      description: { ...article.description, ...description },
      slug: { _type: "slug", current: slug }, slugId: { _type: "slug", current: slugId }, previousSlugs, date, coverAlt: { ...article.coverAlt, ...coverAlt },
      references, sections,
      ...(cover ? { cover } : {}),
    };
    const coverChanged = cover?.asset?._ref !== article.cover?.asset?._ref;
    if (savingDraft && !article.draft) {
      const current = await readBlogArticle(id);
      if (current?._rev !== revision || current.draft) {
        return { error: "This article changed. Reload it before creating a draft." };
      }
      const metadata = new Set(["_id", "_rev", "_createdAt", "_updatedAt", "_type", "coverUrl", "published", "draft"]);
      if (coverChanged) metadata.add("coverCredit");
      if (removeCover) metadata.add("cover");
      const fields = Object.fromEntries(Object.entries(article).filter(([field]) => !metadata.has(field)));
      await writer.create({ ...fields, ...changes, _id: `drafts.${id}`, _type: "blogArticle" });
    } else {
      const patch = writer.patch(article._id).ifRevisionId(revision).set(changes);
      if (removeCover) patch.unset(["cover", "coverCredit"]);
      else if (coverChanged) patch.unset(["coverCredit"]);
      await patch.commit();
    }
  } catch (error) {
    if (error instanceof TypeError && /^(Enter a valid title|Check the content)/.test(error.message)) return { error: error.message };
    return { error: "Could not save this article. Check Sanity write access or reload and try again." };
  }

  if (savingDraft) {
    revalidatePath(blogPath);
  } else {
    for (const affectedSlug of affectedSlugs) revalidateBlog(affectedSlug);
  }
  redirect(`${blogPath}/${encodeURIComponent(id)}?saved=1`);
}

function revalidateBlog(slug?: string) {
  for (const locale of locales) {
    revalidatePath(`/${locale}/blog`);
    if (slug) {
      revalidatePath(`/${locale}/blog/${slug}`);
      revalidatePath(`/${locale}/blog/${slug}/markdown`);
    }
  }
  revalidatePath(blogPath);
  revalidatePath("/sitemap.xml");
}

export async function createBlogDraft() {
  await requireAdmin();
  if (!blogWriteToken()) return { error: "Blog editing is unavailable." };
  const id = crypto.randomUUID();
  const empty = { en: "", id: "" };
  try {
    await blogClient().create({
      _id: `drafts.${id}`, _type: "blogArticle",
      title: empty, category: empty, description: empty,
      slug: { _type: "slug", current: `article-${id.slice(0, 12)}` },
      date: new Date().toISOString().slice(0, 10),
      sections: [{
        _key: crypto.randomUUID(), _type: "articleSection", id: "section-1",
        title: empty, paragraphs: { en: [], id: [] },
      }],
    });
  } catch {
    return { error: "Could not create the draft. Check Sanity write access." };
  }
  revalidatePath(blogPath);
  return { id };
}

export async function bulkBlogAction(intent: "publish" | "unpublish" | "delete", ids: string[]) {
  await requireAdmin();
  if (!blogWriteToken() || !["publish", "unpublish", "delete"].includes(intent)
    || !Array.isArray(ids) || ids.length > 10 || ids.some((id) => typeof id !== "string" || !validBlogId(id))) {
    return { changed: 0, failed: 0, incomplete: 0, error: "Invalid blog action or missing write access." };
  }
  const writer = blogClient().withConfig({ perspective: "raw" });
  const slugs = new Set<string>();
  const result = await bulkAdminDocuments(writer, intent, ids, async (id) => {
    const versions = await getBlogVersions(id, writer);
    for (const article of [versions.draft, versions.published]) {
      if (!article) continue;
      for (const slug of [article.slug, article.slugId, ...(article.previousSlugs ?? [])]) {
        if (slug) slugs.add(slug);
      }
    }
    return versions;
  }, (article) => Boolean(
    article.slug && article.date && article.cover?.asset?._ref
    && article.sections?.length
    && locales.every((locale) => article.title?.[locale]?.trim() && article.category?.[locale]?.trim()
      && article.description?.[locale]?.trim() && article.coverAlt?.[locale]?.trim()
      && article.sections.every((section) => section.title?.[locale]?.trim() && section?.paragraphs?.[locale]?.some((text) => text.trim()))),
  ), (article) => ({ date: article.date }));
  if (result.changed) {
    for (const slug of slugs) revalidateBlog(slug);
    if (!slugs.size) revalidateBlog();
  }
  return result;
}
