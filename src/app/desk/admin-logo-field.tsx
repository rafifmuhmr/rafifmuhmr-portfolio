"use client";

import Image from "next/image";
import { AttachmentChip } from "@/components/attachment-chip";
import { DropZone } from "@/components/drop-zone";
import { Button } from "@/components/ui/button";
import { logoByteLimit, logoTypes } from "./admin-logo-options";
import { useImageAttachment } from "./use-image-attachment";

export type LogoSelection = { file?: File; removed?: boolean };
export function AdminLogoField({ name, label, url, selection, disabled, onChange }: {
  name: string;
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
