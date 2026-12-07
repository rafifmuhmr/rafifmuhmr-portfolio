"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { educationLogo } from "@/config/education";
import { parseCompactMarkdown } from "@/lib/compact-markdown";
import { AdminItemList } from "../../admin-item-list";
import { AdminLogoField, type LogoSelection } from "../../admin-logo-field";
import { AdminMonthPicker } from "../../admin-month-picker";
import { AdminNotice } from "../../admin-notice";
import { AdminRichTextEditor } from "../../admin-rich-text-editor";
import { educationCopy, educationLocales, type EducationEntry } from "../education-fields";

type Result = { error: string };

export function EducationForm({ education, canWrite, action }: {
  education: Partial<EducationEntry>;
  canWrite: boolean;
  action: (previous: Result | null, data: FormData) => Promise<Result>;
}) {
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
    <form onSubmit={handleSubmit} className="grid w-full min-w-0 max-w-3xl gap-6">
      {result && !pending && <AdminNotice error={result.error} errorTitle="Could not save education." successTitle="Education saved." />}
      <fieldset disabled={disabled} className="grid min-w-0 gap-6">
        <Card>
          <CardHeader><CardTitle>School details</CardTitle></CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid items-start gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="school">School name</Label>
                <Input id="school" name="school" required defaultValue={education.school ?? ""} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="website">School website</Label>
                <Input id="website" name="website" type="url" defaultValue={education.website ?? ""} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="start">Start date</Label>
                <AdminMonthPicker id="start" label="Start date" initialValue={education.start} disabled={disabled} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="end">End date</Label>
                <AdminMonthPicker id="end" label="End date" initialValue={education.end} disabled={disabled} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="order">Display order</Label>
                <Input id="order" name="order" type="number" min={1} step={1} required defaultValue={education.order ?? 100} />
                <p className="text-xs text-muted-foreground">Lower numbers appear first.</p>
              </div>
            </div>
            <AdminLogoField name="logo" label="School logo" url={education.logoUrl}
              fallbackUrl={education.id ? educationLogo(education.id) : undefined} selection={logo} disabled={disabled} onChange={setLogo} />
          </CardContent>
        </Card>
        <Tabs defaultValue="en" className="min-w-0 gap-4">
          <TabsList aria-label="Education language">
            <TabsTrigger value="en" type="button">English</TabsTrigger>
            <TabsTrigger value="id" type="button">Indonesian</TabsTrigger>
          </TabsList>
          {educationLocales.map((locale) => {
            const description = education.description?.[locale] ?? "";
            return (
              <TabsContent key={locale} value={locale} keepMounted className="min-w-0">
                <div className="grid gap-4">
                  {educationCopy.map(({ key, label }) => {
                    const id = `${key}.${locale}`;
                    return <div className="grid gap-2" key={id}>
                      <Label htmlFor={id}>{label}</Label>
                      <Input id={id} name={id} defaultValue={education[key]?.[locale] ?? ""} />
                    </div>;
                  })}
                  <AdminRichTextEditor id={`description.${locale}`} label="Description" disabled={disabled}
                    text={description} initialContent={parseCompactMarkdown(description)} />
                  <AdminItemList name={`skills.${locale}`} label="Skills" values={education.skills?.[locale]} />
                </div>
              </TabsContent>
            );
          })}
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
