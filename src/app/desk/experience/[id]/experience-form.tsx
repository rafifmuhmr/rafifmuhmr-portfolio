"use client";

import Image from "next/image";
import { startTransition, useActionState, useState, type FormEvent, type ReactNode } from "react";
import { PlusIcon, XIcon } from "lucide-react";
import { AttachmentChip } from "@/components/attachment-chip";
import { DropZone } from "@/components/drop-zone";
import { SortableList } from "@/components/sortable-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminRichTextEditor } from "../../admin-rich-text-editor";
import { parseExperienceDescription } from "../experience-description";
import { experienceIcons } from "@/config/experience-icons";
import { AdminItemList } from "../../admin-item-list";
import { AdminNotice } from "../../admin-notice";
import { useImageAttachment } from "../../use-image-attachment";
import { experienceLocales, logoByteLimit, logoFields, logoTypes, positionCopy, type ExperienceEntry, type LogoKey, type Position } from "../experience-fields";

import { ExperienceMonthPicker } from "./experience-month-picker";

type Result = { error: string };
type LogoSelection = { file?: File; removed?: boolean };
const iconOptions = [{ value: "", label: "Default" }, ...experienceIcons.map(({ value, title }) => ({ value, label: title }))];

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return <div className="grid min-w-0 gap-2"><Label htmlFor={id}>{label}</Label>{children}</div>;
}

function LogoField({ name, label, url, selection, disabled, onChange }: {
  name: LogoKey;
  label: string;
  url?: string;
  selection: LogoSelection;
  disabled: boolean;
  onChange: (selection: LogoSelection) => void;
}) {
  const attachment = useImageAttachment(selection.file);

  return (
    <section className="grid min-w-0 gap-2" aria-labelledby={`${name}-label`}>
      <h3 id={`${name}-label`} className="text-sm font-medium">{label}</h3>
      {url && !selection.removed && !selection.file && (
        <div className="flex items-center gap-3">
          <Image src={url} alt="" width={40} height={40} className="size-10 rounded-md bg-muted object-contain" />
          <Button type="button" variant="outline" size="sm" onClick={() => onChange({ removed: true })}>Remove uploaded logo</Button>
        </div>
      )}
      {selection.removed && !selection.file && <Button type="button" variant="outline" size="sm" className="justify-self-start"
        onClick={() => onChange({})}>Keep current logo</Button>}
      <DropZone role="group" aria-label={label} accept={logoTypes.join(",")} maxSize={logoByteLimit} maxFiles={1} multiple={false}
        disabled={disabled} onFilesChange={([file]) => onChange({ ...selection, file })}
        renderFile={({ file }, { onRemove }) => <AttachmentChip name={file.name} size={file.size} type={file.type} {...attachment} onRemove={onRemove} />} />
    </section>
  );
}

function PositionFields({ position, index, disabled, remove }: {
  position: Position;
  index: number;
  disabled: boolean;
  remove: () => void;
}) {
  const field = `position.${position._key}`;
  return (
    <div className="grid min-w-0 gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">Position {index + 1}</p>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove position ${index + 1}`} onClick={remove}><XIcon aria-hidden /></Button>
      </div>
      <div className="grid items-start gap-3 sm:grid-cols-3">
        <Field id={`${field}.start`} label="Start date">
          <ExperienceMonthPicker id={`${field}.start`} label="Start date" initialValue={position.start} disabled={disabled} />
        </Field>
        <Field id={`${field}.end`} label="End date">
          <ExperienceMonthPicker id={`${field}.end`} label="End date" initialValue={position.end} disabled={disabled}
            clearable describedBy={`${field}-end-hint`} />
          <p id={`${field}-end-hint`} className="text-xs text-muted-foreground">Leave empty for an ongoing role.</p>
        </Field>
        <Field id={`${field}.icon`} label="Icon">
          <Select name={`${field}.icon`} defaultValue={position.icon ?? ""} items={iconOptions} disabled={disabled}>
            <SelectTrigger id={`${field}.icon`} className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              {iconOptions.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <Tabs defaultValue="en" className="min-w-0 gap-4">
        <TabsList aria-label={`Position ${index + 1} language`}>
          <TabsTrigger value="en" type="button">English</TabsTrigger>
          <TabsTrigger value="id" type="button">Indonesian</TabsTrigger>
        </TabsList>
        {experienceLocales.map((locale) => (
          <TabsContent key={locale} value={locale} keepMounted className="min-w-0">
            <div className="grid gap-4">
              {positionCopy.map(({ key, label }) => {
                const id = `${field}.${key}.${locale}`;
                const props = { id, name: id, defaultValue: position[key]?.[locale] ?? "" };
                if (key === "description") {
                  return <AdminRichTextEditor key={key} id={id} label={label} disabled={disabled}
                    text={props.defaultValue} initialContent={parseExperienceDescription(props.defaultValue)} />;
                }
                return <Field id={id} label={label} key={key}><Input {...props} /></Field>;
              })}
              <AdminItemList name={`${field}.skills.${locale}`} label="Skills" values={position.skills?.[locale]} />
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

export function ExperienceForm({ experience, canWrite, action }: {
  experience: Partial<ExperienceEntry>;
  canWrite: boolean;
  action: (previous: Result | null, data: FormData) => Promise<Result>;
}) {
  const [positions, setPositions] = useState(() => (experience.positions ?? []).map((position) => ({ ...position, id: position._key })));
  const [logos, setLogos] = useState<Record<LogoKey, LogoSelection>>({ logo: {}, logoDark: {} });
  const [result, submit, pending] = useActionState(action, null);
  const disabled = !canWrite || pending;
  const bytes = logoFields.reduce((total, { key }) => total + (logos[key].file?.size ?? 0), 0);
  const tooLarge = bytes > logoByteLimit;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || tooLarge) return;
    const data = new FormData(event.currentTarget);
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    data.set("intent", submitter instanceof HTMLButtonElement ? submitter.value : "draft");
    positions.forEach(({ id }) => data.append("position", id));
    for (const { key } of logoFields) {
      const { file, removed } = logos[key];
      if (file) data.set(key, file);
      else if (removed) data.set(`remove.${key}`, "1");
    }
    startTransition(() => submit(data));
  }

  return (
    <form onSubmit={handleSubmit} className="grid w-full min-w-0 max-w-3xl gap-6">
      {result && !pending && <AdminNotice error={result.error} errorTitle="Could not save experience." successTitle="Experience saved." />}
      <fieldset disabled={disabled} className="grid min-w-0 gap-6">
        <Card>
          <CardHeader><CardTitle>Company details</CardTitle></CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid items-start gap-4 sm:grid-cols-2">
              <Field id="companyName" label="Company name"><Input id="companyName" name="companyName" required defaultValue={experience.companyName ?? ""} /></Field>
              <Field id="companyWebsite" label="Company website"><Input id="companyWebsite" name="companyWebsite" type="url" defaultValue={experience.companyWebsite ?? ""} /></Field>
              <Field id="location" label="Location"><Input id="location" name="location" defaultValue={experience.location ?? ""} /></Field>
              <Field id="order" label="Display order">
                <Input id="order" name="order" type="number" min={1} step={1} required defaultValue={experience.order ?? 100} />
                <p className="text-xs text-muted-foreground">Lower numbers appear first.</p>
              </Field>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="isCurrentEmployer" name="isCurrentEmployer" value="on" defaultChecked={experience.isCurrentEmployer ?? false} />
              <Label htmlFor="isCurrentEmployer">Current employer</Label>
            </div>
            <div className="grid items-start gap-4 sm:grid-cols-2">
              {logoFields.map(({ key, label }) => (
                <LogoField key={key} name={key} label={label} url={key === "logo" ? experience.logoUrl : experience.logoDarkUrl}
                  disabled={disabled} selection={logos[key]} onChange={(selection) => setLogos((current) => ({ ...current, [key]: selection }))} />
              ))}
            </div>
            <p role={tooLarge ? "alert" : undefined} className={`text-xs ${tooLarge ? "text-destructive" : "text-muted-foreground"}`}>
              {tooLarge ? "The selected logos exceed 4 MB. Remove a file or pick smaller images." : "JPG, PNG, or WebP. Up to 4 MB total per save."}
            </p>
          </CardContent>
        </Card>

        <section className="grid gap-2" aria-labelledby="experience-positions">
          <h2 id="experience-positions" className="text-sm font-medium">Positions</h2>
          <p className="text-sm text-muted-foreground">Position order applies to both languages.</p>
          {positions.length > 0 && <SortableList items={positions} onReorder={setPositions} label="Position order"
            getLabel={(position) => position.title?.en || position.title?.id || "Position"}
            renderItem={(position, { index }) => <PositionFields position={position} index={index} disabled={disabled}
              remove={() => setPositions((current) => current.filter(({ id }) => id !== position.id))} />} />}
          <Button type="button" variant="outline" onClick={() => {
            const id = crypto.randomUUID();
            setPositions((current) => [...current, { id, _key: id }]);
          }}><PlusIcon aria-hidden /> Add position</Button>
        </section>

        <div className="flex gap-2">
          <Button type="submit" name="intent" value="draft" variant="outline" disabled={tooLarge}>Save draft</Button>
          <Button type="submit" name="intent" value="publish" disabled={tooLarge}>{pending ? "Saving…" : "Publish"}</Button>
        </div>
      </fieldset>
      {!canWrite && <p role="status" className="text-sm text-muted-foreground">Configure a Sanity write token to enable saving.</p>}
    </form>
  );
}
