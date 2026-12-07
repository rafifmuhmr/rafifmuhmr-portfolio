"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { useTheme } from "next-themes";
import type { bookmarkLogo } from "@/config/bookmarks";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { AdminLogoField, type LogoSelection } from "../../admin-logo-field";
import { AdminNotice } from "../../admin-notice";
import { bookmarkCategories, bookmarkLocales, type BookmarkFields, type BookmarkRecord } from "../bookmark-fields";

type Result = { error: string };

export function BookmarkForm({ bookmark, fallbackLogo, canWrite, action }: {
  bookmark: BookmarkFields & Pick<BookmarkRecord, "logoUrl">;
  fallbackLogo?: ReturnType<typeof bookmarkLogo>;
  canWrite: boolean;
  action: (previous: Result | null, data: FormData) => Promise<Result>;
}) {
  const { resolvedTheme } = useTheme();
  const fallbackLogoUrl = resolvedTheme === "dark" ? fallbackLogo?.dark ?? fallbackLogo?.light : fallbackLogo?.light;
  const [logo, setLogo] = useState<LogoSelection>({});
  const [result, submit, pending] = useActionState(action, null);
  const disabled = !canWrite || pending;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled) return;
    const data = new FormData(event.currentTarget);
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    data.set("intent", submitter instanceof HTMLButtonElement ? submitter.value : "draft");
    if (logo.file) data.set("logo", logo.file);
    else if (logo.removed) data.set("remove.logo", "1");
    startTransition(() => submit(data));
  }

  return (
    <form className="grid min-w-0 max-w-3xl gap-6" onSubmit={handleSubmit}>
      {result && !pending && <AdminNotice error={result.error} errorTitle="Could not save bookmark." successTitle="Bookmark saved." />}
      <fieldset disabled={disabled} className="grid min-w-0 gap-6">
        <Card>
          <CardHeader><CardTitle>Bookmark details</CardTitle></CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="bookmark-title">Title</Label>
              <Input id="bookmark-title" name="title" required maxLength={200} defaultValue={bookmark.title} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="bookmark-url">Website URL</Label>
              <Input id="bookmark-url" name="href" type="url" maxLength={2048} defaultValue={bookmark.href} />
            </div>
            <div className="grid items-start gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="bookmark-category">Category</Label>
                <Select name="category" items={bookmarkCategories} defaultValue={bookmark.category ?? null} disabled={disabled}>
                  <SelectTrigger id="bookmark-category" className="w-full"><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    {bookmarkCategories.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="bookmark-order">Display order</Label>
                <Input id="bookmark-order" name="order" type="number" min={1} step={1} required
                  defaultValue={bookmark.order ?? 100} aria-describedby="bookmark-order-hint" />
                <p id="bookmark-order-hint" className="text-xs text-muted-foreground">Lower numbers appear first in the category.</p>
              </div>
            </div>
            <AdminLogoField name="bookmark-logo" label="Logo" url={bookmark.logoUrl} fallbackUrl={fallbackLogoUrl}
              selection={logo} disabled={disabled} onChange={setLogo} />
          </CardContent>
        </Card>
        <Tabs defaultValue="en" className="min-w-0 gap-4">
          <TabsList aria-label="Description language">
            <TabsTrigger value="en" type="button">English</TabsTrigger>
            <TabsTrigger value="id" type="button">Indonesian</TabsTrigger>
          </TabsList>
          {bookmarkLocales.map((locale) => (
            <TabsContent key={locale} value={locale} keepMounted>
              <div className="grid gap-2">
                <Label htmlFor={`bookmark-description-${locale}`}>Description</Label>
                <Textarea id={`bookmark-description-${locale}`} name={`description.${locale}`}
                  lang={locale} rows={4} maxLength={1000} defaultValue={bookmark.description?.[locale]} />
              </div>
            </TabsContent>
          ))}
        </Tabs>
        <div className="flex gap-2">
          <Button type="submit" name="intent" value="draft" variant="outline">Save draft</Button>
          <Button type="submit" name="intent" value="publish">{pending ? "Saving…" : "Publish"}</Button>
        </div>
      </fieldset>
      {!canWrite && <p role="status" className="text-sm text-muted-foreground">Configure a Sanity write token to enable saving.</p>}
    </form>
  );
}
