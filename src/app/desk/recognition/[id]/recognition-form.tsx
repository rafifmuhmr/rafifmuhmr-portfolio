"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { recognitionLogo } from "@/config/recognition";
import { recognitionCategories } from "@/lib/recognition-content";
import { AdminItemList } from "../../admin-item-list";
import { AdminLogoField, type LogoSelection } from "../../admin-logo-field";
import { AdminMonthPicker } from "../../admin-month-picker";
import { AdminNotice } from "../../admin-notice";
import type { RecognitionRecord } from "../recognition-fields";

type Result = { error: string };

export function RecognitionForm({ recognition, canWrite, action }: {
  recognition: Partial<RecognitionRecord>;
  canWrite: boolean;
  action: (previous: Result | null, data: FormData) => Promise<Result>;
}) {
  const [issuer, setIssuer] = useState(recognition.issuer ?? "");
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
      {result && !pending && <AdminNotice error={result.error} errorTitle="Could not save recognition." successTitle="Recognition saved." />}
      <fieldset disabled={disabled} className="grid min-w-0 gap-6">
        <Card>
          <CardHeader><CardTitle>Credential details</CardTitle></CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid items-start gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" required defaultValue={recognition.title ?? ""} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="issuer">Issuer</Label>
                <Input id="issuer" name="issuer" value={issuer} onChange={(event) => setIssuer(event.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <Select items={recognitionCategories} defaultValue={recognition.category ?? "certificate"} name="category" disabled={disabled}>
                  <SelectTrigger id="category" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {recognitionCategories.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="issued">Issue month</Label>
                <AdminMonthPicker id="issued" label="Issue month" initialValue={recognition.issued} disabled={disabled}
                  clearable displayValue={(value) => value.split(".").slice(-2).join(".")} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="credentialUrl">Credential URL</Label>
                <Input id="credentialUrl" name="credentialUrl" type="url" defaultValue={recognition.credentialUrl ?? ""} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="order">Display order</Label>
                <Input id="order" name="order" type="number" min={1} step={1} required defaultValue={recognition.order ?? 100} />
                <p className="text-xs text-muted-foreground">Lower numbers appear first.</p>
              </div>
            </div>
            <AdminLogoField name="logo" label="Issuer logo" url={recognition.logoUrl}
              fallbackUrl={recognitionLogo(issuer.trim())} selection={logo} disabled={disabled} onChange={setLogo} />
          </CardContent>
        </Card>
        <AdminItemList name="tags" label="Tags" values={recognition.tags} />
        <div className="flex gap-2">
          <Button type="submit" name="intent" value="draft" variant="outline">Save draft</Button>
          <Button type="submit" name="intent" value="publish">{pending ? "Saving…" : "Publish"}</Button>
        </div>
      </fieldset>
      {!canWrite && <p role="status" className="text-sm text-muted-foreground">Configure a Sanity write token to enable saving.</p>}
    </form>
  );
}
