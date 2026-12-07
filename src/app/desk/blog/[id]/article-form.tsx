"use client";

import { PlusIcon, XIcon } from "lucide-react";
import Image from "next/image";
import { AttachmentChip } from "@/components/attachment-chip";
import { SortableList } from "@/components/sortable-list";
import { DropZone } from "@/components/drop-zone";
import { AdminSavedImage } from "../../admin-saved-image";
import { FullBiographyPreview } from "@/components/full-biography-preview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useImageAttachment } from "../../use-image-attachment";
import { AdminMonthPicker } from "../../admin-month-picker";
import { useActionState, useState } from "react";
import { SimpleDocumentEditor } from "@/components/templates/simple-document-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { slugFromTitle } from "@/lib/content-slug";
import { BlogArticleHeader } from "@/components/blog/blog-article-header";
import { getReadingMinutes } from "@/config/blog";
import { blogEditorContent, blogParagraphs } from "@/lib/blog-rich-content";
import type { BlogArticle } from "../data";

const languages = ["en", "id"] as const;
const labels = { en: "English", id: "Indonesian" };
const fields = ["title", "category", "description", "coverAlt"] as const;

export function ArticleForm({ article, canSave, action }: {
  article: BlogArticle;
  canSave: boolean;
  action: (previous: { error: string } | null, form: FormData) => Promise<{ error: string }>;
}) {
  const [autoSlug, setAutoSlug] = useState(
    !article.published && (!article.slug || (!article.title?.en && article.slug === `article-${article._id.replace(/^drafts\./, "").slice(0, 12)}`)),
  );
  const [autoSlugId, setAutoSlugId] = useState(!article.slugId);
  const [language, setLanguage] = useState<(typeof languages)[number]>("en");
  const [sections, setSections] = useState(() => (article.sections ?? []).map((section) => ({
    ...section, key: section._key ?? section.id,
  })));
  const [sectionIndex, setSectionIndex] = useState(0);
  const [references, setReferences] = useState(() => (article.references ?? []).map((item, index) => ({
    ...item, key: item._key ?? `reference-${index + 1}`,
  })));
  const [cover, setCover] = useState<File | null>(null);
  const [removeCover, setRemoveCover] = useState(false);
  const attachment = useImageAttachment(cover);
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries([
    ["slug", article.slug ?? ""],
    ["slugId", article.slugId ?? ""],
    ["date", article.date ?? ""],
    ...fields.flatMap((field) => languages.map((locale) => [`${field}.${locale}`, article[field]?.[locale] ?? ""])),
    ...sections.flatMap((section) => [
      [`section.${section.key}.id`, section.id],
      ...languages.map((locale) => [`section.${section.key}.title.${locale}`, section.title?.[locale] ?? ""]),
    ]),
  ]));
  const slug = autoSlug ? slugFromTitle(values["title.en"] ?? "", 160) : values.slug;
  const slugId = autoSlugId ? slugFromTitle(values["title.id"] ?? "", 160) : values.slugId;
  const [documents, setDocuments] = useState<Record<string, string>>({});
  const [result, submit, pending] = useActionState(async (previous: { error: string } | null, form: FormData) => {
    for (const [key, value] of Object.entries(values)) form.set(key, value);
    form.set("slug", slug);
    form.set("slugId", slugId);
    for (const section of sections) {
      form.append("section", section.key);
      for (const locale of languages) {
        const key = `section.${section.key}.content.${locale}`;
        if (documents[key]) form.set(key, documents[key]);
      }
    }
    for (const reference of references) {
      form.append("reference", reference.key);
      form.set(`reference.${reference.key}.title`, reference.title);
      form.set(`reference.${reference.key}.url`, reference.url);
    }
    if (cover) {
      if (cover.size > 4 * 1024 * 1024) return { error: "Choose a cover up to 4 MB." };
      form.set("cover", cover);
    }
    else if (removeCover) form.set("removeCover", "1");
    return action(previous, form);
  }, null);
  const section = sections[sectionIndex];
  const sectionContent = documents[`section.${section?.key}.content.${language}`];
  const previewDocument = section
    ? sectionContent
      ? JSON.parse(sectionContent)
      : blogEditorContent(section.richContent?.[language], section.paragraphs?.[language] ?? [])
    : null;
  const setValue = (key: string, value: string) => setValues((current) => ({ ...current, [key]: value }));

  const previewCover = attachment.previewUrl || (removeCover ? null : article.coverUrl);
  const readingMinutes = getReadingMinutes({
    title: { en: values["title.en"] ?? "", id: values["title.id"] ?? "" },
    description: { en: values["description.en"] ?? "", id: values["description.id"] ?? "" },
    sections: sections.map((item) => {
      const content = documents[`section.${item.key}.content.${language}`];
      return {
        id: item.id,
        title: { ...item.title, [language]: values[`section.${item.key}.title.${language}`] ?? "" },
        paragraphs: {
          ...item.paragraphs,
          [language]: content ? blogParagraphs(JSON.parse(content)) : item.paragraphs?.[language] ?? [],
        },
      };
    }),
  }, language);


  function addSection() {
    const key = crypto.randomUUID();
    const id = `section-${key.slice(0, 8)}`;
    setSections((current) => [...current, { key, id, title: { en: "", id: "" }, paragraphs: { en: [], id: [] } }]);
    setSectionIndex(sections.length);
    setValue(`section.${key}.id`, id);
  }

  return (
    <div className="grid w-full min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,min(68%,60.5rem))_minmax(0,1fr)]">
      <div className="grid min-w-0 gap-6">
        <Card>
          <CardHeader><CardTitle>Article settings</CardTitle></CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid max-w-48 gap-2">
              <Label htmlFor="blog-date">Publication date</Label>
              <AdminMonthPicker id="blog-date" label="Publication date" initialValue={values.date}
                disabled={!canSave || pending} onDateChange={(date) => setValue("date", date)} />
            </div>
            <div className="grid gap-2">
              <p id="blog-cover-label" className="text-sm font-medium">Cover image</p>
              <AdminSavedImage url={article.coverUrl} label="Cover image" removed={removeCover} hasFile={Boolean(cover)}
                disabled={!canSave || pending} onRemoveChange={setRemoveCover}>
                <DropZone role="group" aria-labelledby="blog-cover-label"
                  accept="image/jpeg,image/png,image/webp" maxSize={4 * 1024 * 1024} maxFiles={1}
                  multiple={false} disabled={!canSave || pending}
                  onFilesChange={([file]) => setCover(file ?? null)}
                  renderFile={({ file }, { onRemove }) => (
                    <AttachmentChip name={file.name} size={file.size} type={file.type}
                      {...attachment} onRemove={pending ? undefined : onRemove} />
                  )} />
              </AdminSavedImage>
              <p className="text-xs text-muted-foreground">JPG, PNG, or WebP up to 4 MB.</p>
            </div>
          </CardContent>
        </Card>
        <Tabs value={language} onValueChange={setLanguage}>
          <TabsList aria-label="Article language">
            {languages.map((locale) => <TabsTrigger key={locale} value={locale}>{labels[locale]}</TabsTrigger>)}
          </TabsList>
          {languages.map((locale) => (
            <TabsContent key={locale} value={locale} className="grid min-w-0 gap-5 pt-3 data-hidden:hidden">
              {locale === language && <>
                {fields.map((field) => {
                  const key = `${field}.${locale}`;
                  const props = { id: key, value: values[key] ?? "", onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValue(key, event.target.value) };
                  return <div key={field} className="grid gap-2">
                    <Label htmlFor={key} className="capitalize">{field === "coverAlt" ? "Cover alt text" : field}</Label>
                    {field === "description" ? <Textarea {...props} rows={3} maxLength={1000} /> : <Input {...props} maxLength={field === "coverAlt" ? 300 : field === "title" ? 200 : 100} />}
                  </div>;
                })}
                <div className="grid gap-2">
                  <Label htmlFor={`blog-slug-${locale}`}>Slug</Label>
                  <Input id={`blog-slug-${locale}`} maxLength={160} value={locale === "en" ? slug : slugId}
                    placeholder={`Generated from the ${labels[locale]} title`}
                    onChange={(event) => {
                      if (locale === "en") {
                        setAutoSlug(false);
                        setValue("slug", event.target.value);
                      } else {
                        setAutoSlugId(false);
                        setValue("slugId", event.target.value);
                      }
                    }} />
                </div>
                <section className="grid gap-2" aria-labelledby="blog-sections-label">
                  <h2 id="blog-sections-label" className="font-medium">Article sections</h2>
                  <SortableList
                    items={sections.map((item) => ({ id: item.key, section: item }))}
                    label="Article sections"
                    getLabel={({ section: item }) => values[`section.${item.key}.title.${locale}`] || item.id}
                    onReorder={(items) => {
                      setSections(items.map((item) => item.section));
                      setSectionIndex(Math.max(0, items.findIndex((item) => item.id === section?.key)));
                    }}
                    renderItem={({ section: item }, { index }) => (
                      <div className="flex min-w-0 items-center gap-2">
                        <Button type="button" variant={index === sectionIndex ? "secondary" : "ghost"}
                          className="h-auto min-h-8 min-w-0 flex-1 justify-start whitespace-normal text-left"
                          aria-pressed={index === sectionIndex} onClick={() => setSectionIndex(index)}>
                          {values[`section.${item.key}.title.${locale}`] || `Section ${index + 1}`}
                        </Button>
                        <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove section ${index + 1}`}
                          disabled={sections.length <= 1 || pending}
                          onClick={() => {
                            setSections((current) => current.filter((entry) => entry.key !== item.key));
                            setSectionIndex((selected) => index < selected ? selected - 1 : Math.min(selected, sections.length - 2));
                          }}>
                          <XIcon aria-hidden />
                        </Button>
                      </div>
                    )}
                  />
                  <Button type="button" variant="outline" onClick={addSection} disabled={sections.length >= 100 || pending}>
                    <PlusIcon aria-hidden /> Add section
                  </Button>
                </section>
                {section && <div className="grid min-w-0 gap-3">
                  <Label htmlFor="blog-section-anchor">Section anchor</Label>
                  <Input id="blog-section-anchor" maxLength={160} value={values[`section.${section.key}.id`] ?? ""}
                    onChange={(event) => setValue(`section.${section.key}.id`, event.target.value)} />
                  <Label htmlFor="blog-section-title">Section title</Label>
                  <Input id="blog-section-title" maxLength={200} value={values[`section.${section.key}.title.${locale}`] ?? ""}
                    onChange={(event) => setValue(`section.${section?.key}.title.${locale}`, event.target.value)} />
                  <SimpleDocumentEditor
                    key={`${section.key}.${locale}`}
                    initialTitle={`${labels[locale]} section body`}
                    fixedTitle
                    compact
                    collaborators={[]}
                    path={["Blog articles", labels[locale], section.id]}
                    initialContent={previewDocument ?? undefined}
                    onChange={(content) => setDocuments((current) => ({
                      ...current, [`section.${section?.key}.content.${locale}`]: JSON.stringify(content),
                    }))}
                  />
                </div>}
              </>}
            </TabsContent>
          ))}
        </Tabs>
        <section className="grid gap-2" aria-labelledby="blog-references-label">
          <h2 id="blog-references-label" className="font-medium">References</h2>
          {references.length > 0 && <SortableList
            items={references.map((reference) => ({ ...reference, id: reference.key }))}
            label="References"
            getLabel={({ title }) => title || "Untitled reference"}
            onReorder={(items) => setReferences(items)}
            renderItem={({ key, title, url }, { index }) => (
              <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                <Input aria-label={`Reference ${index + 1} title`} placeholder="Title" value={title} maxLength={200}
                  className="col-start-1 min-w-0" disabled={pending}
                  onChange={(event) => setReferences((current) => current.map((item) => item.key === key ? { ...item, title: event.target.value } : item))} />
                <Input aria-label={`Reference ${index + 1} URL`} placeholder="URL" type="url" value={url} maxLength={2048}
                  className="col-start-1 row-start-2 min-w-0 sm:col-start-2 sm:row-start-1" disabled={pending}
                  onChange={(event) => setReferences((current) => current.map((item) => item.key === key ? { ...item, url: event.target.value } : item))} />
                <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove reference ${index + 1}`}
                  className="col-start-2 row-start-1 sm:col-start-3" disabled={pending}
                  onClick={() => setReferences((current) => current.filter((item) => item.key !== key))}>
                  <XIcon aria-hidden />
                </Button>
              </div>
            )}
          />}
          <Button type="button" variant="outline" disabled={references.length >= 100 || pending}
            onClick={() => setReferences((current) => [...current, { key: crypto.randomUUID(), title: "", url: "" }])}>
            <PlusIcon aria-hidden /> Add reference
          </Button>
        </section>
        <form action={submit} className="grid justify-items-start gap-2">
          {!canSave && <p className="text-sm text-muted-foreground">Configure a Sanity write token to save this article.</p>}
          {result?.error && <p role="alert" className="text-sm text-destructive">{result.error}</p>}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" name="intent" value="draft" variant={article.draft ? "default" : "outline"}
              disabled={!canSave || pending || attachment.status !== "ready"}>
              {pending && article.draft ? "Saving…" : "Save draft"}
            </Button>
            {!article.draft && <Button type="submit" name="intent" value="published"
              disabled={!canSave || pending || attachment.status !== "ready"}>
              {pending ? "Publishing…" : "Publish"}
            </Button>}
          </div>
        </form>
      </div>
      <Card className="min-w-0 self-start xl:sticky xl:top-0 xl:max-h-[calc(100dvh-3rem)] xl:overflow-y-auto">
        <CardHeader>
          <CardTitle>Article preview</CardTitle>
        </CardHeader>
        <CardContent lang={language} className="grid min-w-0 gap-4 wrap-break-word">
          <BlogArticleHeader preview locale={language} date={values.date}
            category={values[`category.${language}`]} title={values[`title.${language}`] || "Untitled article"}
            description={values[`description.${language}`]}
            readTime={language === "id" ? `${readingMinutes} menit baca` : `${readingMinutes} min read`} />
          {previewCover ? (
            <div className="relative aspect-video overflow-hidden rounded-md bg-muted">
              <Image src={previewCover} alt={values[`coverAlt.${language}`] ?? ""} unoptimized={Boolean(attachment.previewUrl)} fill
                sizes="(min-width: 1536px) max(28vw, calc(100vw - 1320px)), (min-width: 1280px) 30vw, 100vw" className="object-cover" />
            </div>
          ) : (
            <div className="grid aspect-video place-items-center rounded-md bg-muted text-sm text-muted-foreground">
              No cover yet
            </div>
          )}
          {previewDocument && <div className="space-y-2 border-t pt-4">
            <p className="font-semibold">{values[`section.${section?.key}.title.${language}`] || "Untitled section"}</p>
            <FullBiographyPreview document={previewDocument} />
          </div>}
        </CardContent>
      </Card>
    </div>
  );
}
