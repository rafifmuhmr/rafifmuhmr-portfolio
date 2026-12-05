"use client";

import { slugFromTitle } from "@/lib/content-slug";

import Image from "next/image";
import { startTransition, useActionState, useState, type FormEvent, type ReactNode } from "react";
import { PlusIcon, XIcon } from "lucide-react";
import { SortableList } from "@/components/sortable-list";
import { AttachmentChip } from "@/components/attachment-chip";
import { DropZone } from "@/components/drop-zone";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useImageAttachment } from "../../use-image-attachment";
import { AdminNotice } from "../../admin-notice";
import {
  projectCategories, projectCopyFields, projectCoverMaxBytes, projectCoverTypes, projectFormats,
  projectLocales, projectPlatforms, type EditableProject,
} from "../project-fields";
import { AdminDocumentStatus } from "../../admin-document-status";

import { AdminRichTextEditor } from "../../admin-rich-text-editor";
import { AdminItemList } from "../../admin-item-list";

type SaveResult = { error: string } | null;

function ProjectField({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return <div className="grid min-w-0 gap-2"><Label htmlFor={id}>{label}</Label>{children}</div>;
}

function ProjectSelect({ name, label, value, options, disabled, onChange }: {
  name: string;
  label: string;
  value?: string | null;
  options: readonly { value: string; label: string }[];
  onChange?: (value: string) => void;
  disabled: boolean;
}) {
  return (
    <ProjectField id={name} label={label}>
      <Select name={name} defaultValue={value || ""} items={options} disabled={disabled} onValueChange={(next) => onChange?.(next ?? "")}>
        <SelectTrigger id={name} className="w-full"><SelectValue placeholder={`Select ${label.toLowerCase()}`} /></SelectTrigger>
        <SelectContent>
          <SelectItem value="">None</SelectItem>
          {options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </ProjectField>
  );
}

function GalleryAttachment({ file, onRemove }: { file: File; onRemove?: () => void }) {
  const attachment = useImageAttachment(file);
  return <AttachmentChip name={file.name} size={file.size} type={file.type} {...attachment} onRemove={onRemove} />;
}

export function ProjectForm({ project, canSave, action }: {
  project: EditableProject;
  canSave: boolean;
  action: (previous: SaveResult, data: FormData) => Promise<SaveResult>;
}) {
  const [language, setLanguage] = useState<(typeof projectLocales)[number]>("en");
  const [platform, setPlatform] = useState(project.platform ?? "");
  const [tool, setTool] = useState(project.tool ?? "");
  const [previewCopy, setPreviewCopy] = useState<Record<string, string>>({});
  const [title, setTitle] = useState(project.title ?? "");
  const [customSlug, setCustomSlug] = useState(project.slug ?? "");
  const [autoSlug, setAutoSlug] = useState(!project.slug);
  const slug = autoSlug ? slugFromTitle(title, 96) : customSlug;
  const [cover, setCover] = useState<File>();
  const [removeCover, setRemoveCover] = useState(false);
  const coverAttachment = useImageAttachment(cover);
  const { previewUrl } = coverAttachment;
  const [gallery, setGallery] = useState(() => (project.gallery ?? []).map((image) => ({ ...image, id: image._key })));
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [steps, setSteps] = useState(() => (project.process ?? []).map((step) => ({ ...step, id: step._key })));
  const [result, submit, pending] = useActionState(action, null);
  const disabled = !canSave || pending;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || coverAttachment.status !== "ready") return;
    const data = new FormData(event.currentTarget);
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    data.set("intent", submitter instanceof HTMLButtonElement ? submitter.value : "draft");
    if (cover) data.set("cover", cover);
    else if (removeCover) data.set("removeCover", "1");
    gallery.forEach(({ id }) => data.append("galleryKey", id));
    galleryFiles.forEach((file) => data.append("galleryUpload", file));
    steps.forEach(({ id }) => data.append("processKey", id));
    startTransition(() => submit(data));
  }
  const coverUrl = previewUrl ?? (removeCover ? null : project.coverUrl);
  const copy = (field: "subtitle" | "description" | "scope" | "role" | "timeline") =>
    previewCopy[`${field}.${language}`] ?? project[field]?.[language] ?? "";
  const details = [
    [language === "id" ? "Periode" : "Timeline", copy("timeline")],
    [language === "id" ? "Lingkup" : "Scope", copy("scope")],
    [language === "id" ? "Peran" : "Role", copy("role")],
    ["Platform", platform],
    [language === "id" ? "Alat desain" : "Tools", tool],
  ].filter(([, value]) => value.trim());


  return (
    <form onSubmit={handleSubmit} className="grid max-w-6xl items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      {result && !pending && <AdminNotice error={result.error} successTitle="Project saved." errorTitle="Could not save project." />}
      <fieldset disabled={disabled} className="grid min-w-0 gap-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <ProjectField id="title" label="Title">
            <Input id="title" name="title" value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={120} />
          </ProjectField>
          <ProjectField id="slug" label="Slug">
            <Input id="slug" name="slug" value={slug} maxLength={96} placeholder="Generated from the title"
              onChange={(event) => {
                setAutoSlug(false);
                setCustomSlug(event.target.value);
              }} />
          </ProjectField>
          <ProjectSelect name="category" label="Category" value={project.category} disabled={disabled}
            options={projectCategories.map((value) => ({ value, label: value }))} />
          <ProjectSelect name="platform" label="Platform" value={project.platform} disabled={disabled} onChange={setPlatform}
            options={projectPlatforms.map((value) => ({ value, label: value }))} />
          <ProjectSelect name="format" label="Format" value={project.format} disabled={disabled} options={projectFormats} />
          <ProjectField id="year" label="Year">
            <Input id="year" name="year" type="number" min={1900} step={1} defaultValue={project.year ?? ""} />
          </ProjectField>
          <ProjectField id="tool" label="Tool">
            <Input id="tool" name="tool" value={tool} onChange={(event) => setTool(event.target.value)} />
          </ProjectField>
          <ProjectField id="sourceUrl" label="External project URL">
            <Input id="sourceUrl" name="sourceUrl" type="url" defaultValue={project.sourceUrl ?? ""} />
          </ProjectField>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="featured" name="featured" value="on" defaultChecked={project.featured ?? false} />
          <Label htmlFor="featured">Featured project</Label>
        </div>
        <div className="grid gap-2">
          <p id="project-cover-label" className="text-sm font-medium">Cover image</p>
          <DropZone role="group" aria-labelledby="project-cover-label"
            accept={projectCoverTypes.join(",")} maxSize={projectCoverMaxBytes} maxFiles={1}
            multiple={false} disabled={!canSave || pending}
            renderFile={({ file }, { onRemove }) => (
              <AttachmentChip name={file.name} size={file.size} type={file.type}
                {...coverAttachment} onRemove={pending ? undefined : onRemove} />
            )}
            onFilesChange={([file]) => setCover(file)} />
          <p className="text-sm text-muted-foreground">JPG, PNG, or WebP up to 4 MB.</p>
          {project.coverUrl && !cover && (
            <Button type="button" variant="outline" size="sm" className="justify-self-start"
              onClick={() => setRemoveCover(!removeCover)}>
              {removeCover ? "Keep current cover" : "Remove current cover"}
            </Button>
          )}
        </div>
        <section className="grid gap-2" aria-labelledby="project-gallery-label">
          <h2 id="project-gallery-label" className="text-sm font-medium">Gallery</h2>
          {gallery.length > 0 && <SortableList items={gallery} onReorder={setGallery} label="Gallery image order"
            getLabel={(image) => `Gallery image ${gallery.indexOf(image) + 1}`}
            renderItem={(image, { index }) => (
              <div className="flex min-w-0 items-center gap-3">
                {image.url && <Image src={image.url} width={56} height={40} alt="" className="h-10 w-14 rounded-md object-cover" />}
                <span className="flex-1 text-sm">Image {index + 1}</span>
                <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove image ${index + 1}`}
                  onClick={() => setGallery((items) => items.filter(({ id }) => id !== image.id))}>
                  <XIcon aria-hidden />
                </Button>
              </div>
            )} />}
          <DropZone role="group" aria-label="Add gallery images" accept={projectCoverTypes.join(",")}
            maxSize={projectCoverMaxBytes} disabled={disabled} onFilesChange={setGalleryFiles}
            renderFile={({ file }, { onRemove }) => <GalleryAttachment file={file} onRemove={onRemove} />} />
          <p className="text-sm text-muted-foreground">Up to 4 MB of new images per save, including the cover. New images appear at the end of the gallery.</p>
        </section>
        <Tabs value={language} onValueChange={setLanguage} className="gap-4">
          <TabsList aria-label="Project language">
            {projectLocales.map((locale) => (
              <TabsTrigger key={locale} value={locale} type="button" className="px-3">
                {locale === "en" ? "English" : "Indonesian"}
              </TabsTrigger>
            ))}
          </TabsList>
          {projectLocales.map((locale) => (
            <TabsContent key={locale} value={locale} keepMounted>
              <div className="grid gap-4">
                {projectCopyFields.map((field) => {
                  const fieldName = `${field.key}.${locale}`;
                  if ("rich" in field) {
                    return <AdminRichTextEditor key={fieldName} id={fieldName} label={field.label} disabled={disabled}
                      text={project[field.key]?.[locale] ?? ""} document={project.narrative?.[field.key]?.[locale]} />;
                  }
                  const props = {
                    id: fieldName, name: fieldName, maxLength: "maxLength" in field ? field.maxLength : undefined,
                    defaultValue: project[field.key]?.[locale] ?? "",
                    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                      const value = event.target.value;
                      setPreviewCopy((current) => ({ ...current, [fieldName]: value }));
                    },
                  };
                  return (
                    <div key={fieldName} className="grid gap-2">
                      <Label htmlFor={fieldName}>{field.label}</Label>
                      {"multiline" in field ? <Textarea {...props} className="min-h-28" /> : <Input {...props} />}
                    </div>
                  );
                })}
                {(["tags", "deliverables"] as const).map((field) => {
                  const id = `${field}.${locale}`;
                  return <AdminItemList key={id} name={id} label={field === "tags" ? "Tags" : "Deliverables"}
                    values={project[field]?.[locale]} />;
                })}
                <section className="grid gap-2" aria-labelledby={`process-${locale}`}>
                  <h2 id={`process-${locale}`} className="text-sm font-medium">Process</h2>
                  <p className="text-sm text-muted-foreground">Step order applies to both languages.</p>
                  {steps.length > 0 && <SortableList items={steps} onReorder={setSteps} label="Process step order"
                    getLabel={(step) => `Step ${steps.indexOf(step) + 1}`}
                    renderItem={(step, { index }) => {
                      const titleId = `process.${step.id}.title.${locale}`;
                      const descriptionId = `process.${step.id}.description.${locale}`;
                      return (
                        <div className="grid min-w-0 flex-1 gap-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Step {index + 1}</span>
                            <Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove step ${index + 1}`}
                              onClick={() => setSteps((items) => items.filter(({ id }) => id !== step.id))}>
                              <XIcon aria-hidden />
                            </Button>
                          </div>
                          <ProjectField id={titleId} label="Title">
                            <Input id={titleId} name={titleId} defaultValue={step.title?.[locale] ?? ""} />
                          </ProjectField>
                          <ProjectField id={descriptionId} label="Description">
                            <Textarea id={descriptionId} name={descriptionId} defaultValue={step.description?.[locale] ?? ""} />
                          </ProjectField>
                        </div>
                      );
                    }} />}
                  <Button type="button" variant="outline" onClick={() => {
                    const id = crypto.randomUUID();
                    setSteps((items) => [...items, { id, _key: id }]);
                  }}><PlusIcon aria-hidden /> Add step</Button>
                </section>
              </div>
            </TabsContent>
          ))}
        </Tabs>
        {!canSave && <p className="text-sm text-muted-foreground">Configure a Sanity write token to enable saving.</p>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" name="intent" value="draft" variant="outline" disabled={disabled || coverAttachment.status !== "ready"}>
            Save draft
          </Button>
          <Button type="submit" name="intent" value="publish" disabled={disabled || coverAttachment.status !== "ready"}>
            {pending ? "Saving…" : "Publish"}
          </Button>
        </div>
      </fieldset>
      <Card className="lg:sticky lg:top-6">
        <CardHeader className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Project preview</CardTitle>
          <AdminDocumentStatus {...project} />
        </CardHeader>
        <CardContent lang={language} className="grid min-w-0 gap-4 wrap-break-word">
          <div className="space-y-1">
            <h2 className="text-2xl font-medium tracking-tight">{title || "Untitled project"}</h2>
            {copy("subtitle") && <p className="text-base text-muted-foreground">{copy("subtitle")}</p>}
          </div>
          {copy("description") && <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{copy("description")}</p>}
          {details.length > 0 && <dl className="grid grid-cols-2 gap-3 border-t pt-3 text-sm">
            {details.map(([label, value]) => <div key={label} className="space-y-1">
              <dt className="text-xs text-muted-foreground">{label}</dt><dd>{value}</dd>
            </div>)}
          </dl>}
          {coverUrl ? (
            <Image src={coverUrl} alt="" width={640} height={400} unoptimized={Boolean(previewUrl)}
              className="aspect-[8/5] w-full rounded-md object-cover" />
          ) : <p className="text-sm text-muted-foreground">No cover selected.</p>}
          {gallery.some((image) => image.url) && <div className="grid grid-cols-3 gap-2">
            {gallery.map((image, index) => image.url && <Image key={image.id} src={image.url}
              alt={`Gallery image ${index + 1}`} width={120} height={80} className="aspect-[3/2] w-full rounded-md object-cover" />)}
          </div>}
        </CardContent>
      </Card>
    </form>
  );
}
