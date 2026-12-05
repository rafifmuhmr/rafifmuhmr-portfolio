"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminRichTextEditor } from "../../admin-rich-text-editor";
import { AdminNotice } from "../../admin-notice";
import { faqLocales, type FaqFields } from "../faq-fields";

type Result = { error: string };

export function FaqForm({ faq, canWrite, action }: {
  faq: FaqFields;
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
      {result && !pending && <AdminNotice error={result.error} errorTitle="Could not save FAQ." successTitle="FAQ saved." />}
      <fieldset disabled={disabled} className="grid min-w-0 gap-6">
        <Card>
          <CardHeader><CardTitle>Display settings</CardTitle></CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid max-w-xs gap-2">
              <Label htmlFor="faq-order">Display order</Label>
              <Input id="faq-order" name="order" type="number" min={1} step={1} required
                defaultValue={faq.order ?? 100} aria-describedby="faq-order-hint" />
              <p id="faq-order-hint" className="text-xs text-muted-foreground">Lower numbers appear first.</p>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="en" className="min-w-0 gap-4">
          <TabsList aria-label="FAQ language">
            <TabsTrigger value="en" type="button">English</TabsTrigger>
            <TabsTrigger value="id" type="button">Indonesian</TabsTrigger>
          </TabsList>
          {faqLocales.map((locale) => (
            <TabsContent key={locale} value={locale} keepMounted className="min-w-0">
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor={`faq-question-${locale}`}>Question</Label>
                  <Input id={`faq-question-${locale}`} name={`question.${locale}`} defaultValue={faq.question?.[locale] ?? ""} />
                </div>
                <AdminRichTextEditor id={`answer.${locale}`} label="Answer" disabled={disabled}
                  text={faq.answer?.[locale] ?? ""} document={faq.answerRich?.[locale]} />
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
