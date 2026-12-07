"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import { BookDetailContent } from "@/app/[locale]/bookshelf/book-detail-content";
import { AttachmentChip } from "@/components/attachment-chip";
import { DropZone } from "@/components/drop-zone";
import { AdminSavedImage } from "../../admin-saved-image";
import { logoByteLimit, rasterImageTypes } from "../../admin-logo-options";
import { useImageAttachment } from "../../use-image-attachment";
import { slugFromTitle } from "@/lib/content-slug";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { AdminNotice } from "../../admin-notice";
import { bookLocales, type BookFields, type BookRecord } from "../book-fields";

type Result = { error: string };

function previewRating(value: string) {
  const rating = Number(value);
  return value && rating >= 0 && rating <= 5 ? rating : undefined;
}

export function BookForm({ book, canWrite, action }: {
  book: BookFields & Pick<BookRecord, "coverUrl">;
  canWrite: boolean;
  action: (previous: Result | null, data: FormData) => Promise<Result>;
}) {
  const [cover, setCover] = useState<File>();
  const [removeCover, setRemoveCover] = useState(false);
  const attachment = useImageAttachment(cover);
  const [title, setTitle] = useState(book.title ?? "");
  const [locale, setLocale] = useState<(typeof bookLocales)[number]>("en");
  const [descriptions, setDescriptions] = useState(book.description ?? {});
  const [details, setDetails] = useState({
    author: book.author ?? "",
    category: book.category ?? "",
    href: book.href ?? "",
    shelfOrder: String(book.shelfOrder ?? ""),
    widthMm: String(book.widthMm ?? ""),
    heightMm: String(book.heightMm ?? ""),
    gramediaRating: String(book.gramediaRating ?? ""),
    editorialRating: String(book.editorialRating ?? ""),
  });
  const shopUrl = URL.parse(details.href.trim());
  const previewBook = {
    title: title.trim() || "Untitled book",
    author: details.author.trim(),
    category: details.category.trim(),
    description: descriptions,
    href: shopUrl && ["http:", "https:"].includes(shopUrl.protocol) ? shopUrl.href : undefined,
    gramediaRating: previewRating(details.gramediaRating),
    editorialRating: previewRating(details.editorialRating),
  };
  const [customSlug, setCustomSlug] = useState(book.slug?.current);
  const slug = customSlug ?? slugFromTitle(title, 160);
  const coverUrl = attachment.previewUrl ?? (removeCover ? undefined : book.coverUrl);
  const [result, submit, pending] = useActionState(action, null);
  const disabled = !canWrite || pending;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || attachment.status !== "ready") return;
    const data = new FormData(event.currentTarget);
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    data.set("intent", submitter instanceof HTMLButtonElement ? submitter.value : "draft");
    if (cover) data.set("cover", cover);
    else if (removeCover) data.set("removeCover", "1");
    startTransition(() => submit(data));
  }

  return (
    <form className="grid min-w-0 max-w-3xl xl:max-w-[71.5rem] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]" onSubmit={handleSubmit}>
      {result && !pending && <AdminNotice error={result.error} errorTitle="Could not save book." successTitle="Book saved." />}
      <fieldset disabled={disabled} className="grid min-w-0 gap-6">
        <Card>
          <CardHeader><CardTitle>Book details</CardTitle></CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="book-title">Title</Label>
              <Input id="book-title" name="title" required maxLength={200} value={title} onChange={(event) => setTitle(event.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {([
                { key: "author", label: "Author", maxLength: 200 },
                { key: "category", label: "Category", maxLength: 100 },
                { key: "href", label: "Shop URL", maxLength: 2048 },
              ] as const).map(({ key, label, maxLength }) => (
                <div key={key} className="grid gap-2">
                  <Label htmlFor={`book-${key}`}>{label}</Label>
                  <Input id={`book-${key}`} name={key} type={key === "href" ? "url" : "text"}
                    maxLength={maxLength} value={details[key]}
                    onChange={(event) => setDetails({ ...details, [key]: event.target.value })} />
                </div>
              ))}
              <div className="grid gap-2">
                <Label htmlFor="book-slug">Slug</Label>
                <Input id="book-slug" name="slug" maxLength={160} value={slug} placeholder="Generated from the title"
                  onChange={(event) => setCustomSlug(event.target.value)} />
              </div>
              {([
                { key: "shelfOrder", label: "Shelf order", min: 1, step: 1 },
                { key: "widthMm", label: "Width (mm)", min: 0, step: "any" },
                { key: "heightMm", label: "Height (mm)", min: 0, step: "any" },
                { key: "gramediaRating", label: "Gramedia rating", min: 0, max: 5, step: "any" },
                { key: "editorialRating", label: "Editorial rating", min: 0, max: 5, step: "any" },
              ] as const).map(({ key, label, ...constraints }) => (
                <div key={key} className="grid gap-2">
                  <Label htmlFor={`book-${key}`}>{label}</Label>
                  <Input id={`book-${key}`} name={key} type="number" value={details[key]} {...constraints}
                    onChange={(event) => setDetails({ ...details, [key]: event.target.value })} />
                </div>
              ))}
            </div>
            <section className="grid gap-2" aria-labelledby="book-cover-label">
              <h3 id="book-cover-label" className="text-sm font-medium">Cover image</h3>
              <AdminSavedImage url={book.coverUrl} label="Cover image" removed={removeCover} hasFile={Boolean(cover)}
                disabled={disabled} onRemoveChange={setRemoveCover}>
                <DropZone role="group" aria-labelledby="book-cover-label" accept={rasterImageTypes.join(",")} maxSize={logoByteLimit}
                  maxFiles={1} multiple={false} disabled={disabled} onFilesChange={([file]) => setCover(file)}
                  renderFile={({ file }, { onRemove }) => <AttachmentChip name={file.name} size={file.size} type={file.type}
                    {...attachment} onRemove={onRemove} />} />
              </AdminSavedImage>
            </section>
          </CardContent>
        </Card>
        <Tabs value={locale} onValueChange={setLocale} className="min-w-0 gap-4">
          <TabsList aria-label="Description language">
            <TabsTrigger value="en" type="button">English</TabsTrigger>
            <TabsTrigger value="id" type="button">Indonesian</TabsTrigger>
          </TabsList>
          {bookLocales.map((locale) => (
            <TabsContent key={locale} value={locale} keepMounted>
              <div className="grid gap-2">
                <Label htmlFor={`book-description-${locale}`}>Description</Label>
                <Textarea id={`book-description-${locale}`} name={`description.${locale}`}
                  lang={locale} rows={4} maxLength={2000} value={descriptions[locale] ?? ""}
                  onChange={(event) => setDescriptions({ ...descriptions, [locale]: event.target.value })} />
              </div>
            </TabsContent>
          ))}
        </Tabs>
        <div className="flex gap-2">
          <Button type="submit" name="intent" value="draft" variant="outline" disabled={attachment.status !== "ready"}>Save draft</Button>
          <Button type="submit" name="intent" value="publish" disabled={attachment.status !== "ready"}>{pending ? "Saving…" : "Publish"}</Button>
        </div>
      </fieldset>
      <Card className="min-w-0 xl:sticky xl:top-6">
        <CardHeader><CardTitle>Book preview</CardTitle></CardHeader>
        <CardContent className="grid gap-4 wrap-break-word">
          {coverUrl ? (
            <Image src={coverUrl} alt={title ? `${title} cover` : "Book cover"}
              width={176} height={264} unoptimized={Boolean(attachment.previewUrl)}
              className="h-56 w-auto max-w-full justify-self-center rounded-md object-contain" />
          ) : (
            <div className="grid h-56 place-items-center rounded-md border border-dashed text-sm text-muted-foreground">
              No cover image
            </div>
          )}
          <BookDetailContent book={previewBook} locale={locale} />
        </CardContent>
      </Card>
      {!canWrite && <p role="status" className="text-sm text-muted-foreground">Configure a Sanity write token to enable saving.</p>}
    </form>
  );
}
