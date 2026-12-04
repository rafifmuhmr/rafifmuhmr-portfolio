"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminRichTextEditor } from "../../admin-rich-text-editor";
import { AdminItemList } from "../../admin-item-list";
import { AdminNotice } from "../../admin-notice";
import { serviceIcons, serviceLocales, type ServiceFields } from "../service-fields";

type Result = { error: string };

export function ServiceForm({ service, canWrite, action }: {
  service: ServiceFields;
  canWrite: boolean;
  action: (previous: Result | null, data: FormData) => Promise<Result>;
}) {
  const [result, submit, pending] = useActionState(action, null);
  const disabled = !canWrite || pending;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled) return;

    const data = new FormData(event.currentTarget);
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    data.set("intent", submitter instanceof HTMLButtonElement ? submitter.value : "draft");
    startTransition(() => submit(data));
  }

  return (
    <form className="grid min-w-0 max-w-3xl gap-6" onSubmit={handleSubmit}>
      {result && !pending && <AdminNotice error={result.error} errorTitle="Could not save service." successTitle="Service saved." />}
      <fieldset disabled={disabled} className="grid min-w-0 gap-6">
        <Card>
          <CardHeader><CardTitle>Display settings</CardTitle></CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid items-start gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="service-icon">Icon</Label>
                <Select name="icon" defaultValue={service.icon ?? "design"} items={serviceIcons} disabled={disabled}>
                  <SelectTrigger id="service-icon" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {serviceIcons.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="service-order">Display order</Label>
                <Input id="service-order" name="order" type="number" min={1} step={1} required
                  defaultValue={service.order ?? 100} aria-describedby="service-order-hint" />
                <p id="service-order-hint" className="text-xs text-muted-foreground">Lower numbers appear first.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="service-examples" name="showDesignExamples" value="on" defaultChecked={service.showDesignExamples ?? false} />
              <Label htmlFor="service-examples">Show design examples</Label>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="en" className="min-w-0 gap-4">
          <TabsList aria-label="Service language">
            <TabsTrigger value="en" type="button">English</TabsTrigger>
            <TabsTrigger value="id" type="button">Indonesian</TabsTrigger>
          </TabsList>
          {serviceLocales.map((locale) => (
            <TabsContent key={locale} value={locale} keepMounted className="min-w-0">
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor={`service-title-${locale}`}>Title</Label>
                  <Input id={`service-title-${locale}`} name={`title.${locale}`} defaultValue={service.title?.[locale] ?? ""} />
                </div>
                <AdminRichTextEditor id={`description.${locale}`} label="Description" disabled={disabled}
                  text={service.description?.[locale] ?? ""} document={service.descriptionRich?.[locale]} />
                <AdminItemList name={`deliverables.${locale}`} label="Deliverables" values={service.deliverables?.[locale]} />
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
