"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { PlusIcon, XIcon } from "lucide-react";
import { SortableList } from "@/components/sortable-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { approachLocales, type DesignApproach } from "@/lib/design-approach";
import { AdminNotice } from "../admin-notice";
import { AdminRichTextEditor } from "../admin-rich-text-editor";

type SaveResult = { error: string };

export function ApproachForm({ approach, canSave, action }: {
  approach: DesignApproach;
  canSave: boolean;
  action: (previous: SaveResult | null, form: FormData) => Promise<SaveResult>;
}) {
  const [steps, setSteps] = useState(() => (approach.steps ?? []).map((step) => ({ ...step, id: step._key })));
  const [result, submit, pending] = useActionState(action, null);
  const disabled = !canSave || pending;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled) return;
    const form = new FormData(event.currentTarget);
    steps.forEach(({ id }) => form.append("step", id));
    startTransition(() => submit(form));
  }

  return (
    <form onSubmit={handleSubmit} className="grid w-full min-w-0 max-w-3xl gap-6">
      {result && !pending && <AdminNotice error={result.error} successTitle="Design approach saved." errorTitle="Could not save Design approach." />}
      <fieldset disabled={disabled} className="grid min-w-0 gap-6">
        <Tabs defaultValue="en" className="min-w-0 gap-4">
          <TabsList aria-label="Design approach language">
            <TabsTrigger value="en" type="button">English</TabsTrigger>
            <TabsTrigger value="id" type="button">Indonesian</TabsTrigger>
          </TabsList>
          {approachLocales.map((locale) => (
            <TabsContent key={locale} value={locale} keepMounted className="min-w-0">
              <div className="grid gap-6">
                <div className="grid gap-2">
                  <Label htmlFor={`heading.${locale}`}>Section heading</Label>
                  <Input id={`heading.${locale}`} name={`heading.${locale}`} defaultValue={approach.heading?.[locale] ?? ""} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor={`description.${locale}`}>Section description</Label>
                  <Textarea id={`description.${locale}`} name={`description.${locale}`} defaultValue={approach.description?.[locale] ?? ""} />
                </div>
                <section className="grid gap-2" aria-labelledby={`principles-${locale}`}>
                  <h2 id={`principles-${locale}`} className="text-sm font-medium">Design principles</h2>
                  <p className="text-sm text-muted-foreground">Principle order applies to both languages.</p>
                  {steps.length > 0 && <SortableList items={steps} onReorder={setSteps} label="Principle order"
                    getLabel={(step) => step.title?.[locale] || "Design principle"}
                    renderItem={(step, { index }) => {
                      const titleId = `step.${step.id}.title.${locale}`;
                      return (
                        <div className="grid min-w-0 gap-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Principle {index + 1}</span>
                            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove principle ${index + 1}`}
                              onClick={() => setSteps((current) => current.filter(({ id }) => id !== step.id))}>
                              <XIcon aria-hidden />
                            </Button>
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor={titleId}>Title</Label>
                            <Input id={titleId} name={titleId} defaultValue={step.title?.[locale] ?? ""} />
                          </div>
                          <AdminRichTextEditor id={`step.${step.id}.description.${locale}`} label="Description"
                            text={step.description?.[locale] ?? ""} document={step.descriptionRich?.[locale]} disabled={disabled} />
                        </div>
                      );
                    }} />}
                  <Button type="button" variant="outline" onClick={() => {
                    const id = crypto.randomUUID();
                    setSteps((current) => [...current, { id, _key: id }]);
                  }}><PlusIcon aria-hidden /> Add principle</Button>
                </section>
              </div>
            </TabsContent>
          ))}
        </Tabs>
        <div><Button type="submit">{pending ? "Saving…" : "Save changes"}</Button></div>
      </fieldset>
      {!canSave && <p role="status" className="text-sm text-muted-foreground">Configure a Sanity write token to enable saving.</p>}
    </form>
  );
}
