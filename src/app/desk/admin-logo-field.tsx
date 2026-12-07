"use client";

import { AttachmentChip } from "@/components/attachment-chip";
import { DropZone } from "@/components/drop-zone";
import { AdminSavedImage } from "./admin-saved-image";
import { logoByteLimit, logoTypes } from "./admin-logo-options";
import { useImageAttachment } from "./use-image-attachment";

export type LogoSelection = { file?: File; removed?: boolean };
export function AdminLogoField({ name, label, url, fallbackUrl, selection, disabled, onChange }: {
  name: string;
  label: string;
  url?: string;
  fallbackUrl?: string;
  selection: LogoSelection;
  disabled: boolean;
  onChange: (selection: LogoSelection) => void;
}) {
  const attachment = useImageAttachment(selection.file);

  return (
    <section className="grid min-w-0 gap-2" aria-labelledby={`${name}-label`}>
      <h3 id={`${name}-label`} className="text-sm font-medium">{label}</h3>
      <AdminSavedImage url={url ?? fallbackUrl} label={url ? label : `Default ${label.toLowerCase()}`} removed={selection.removed} hasFile={Boolean(selection.file)}
        disabled={disabled} onRemoveChange={(removed) => onChange({ removed })}>
        <DropZone role="group" aria-label={label} accept={logoTypes.join(",")} maxSize={logoByteLimit} maxFiles={1} multiple={false}
          disabled={disabled} onFilesChange={([file]) => onChange({ ...selection, file })}
          renderFile={({ file }, { onRemove }) => <AttachmentChip name={file.name} size={file.size} type={file.type} {...attachment} onRemove={onRemove} />} />
      </AdminSavedImage>
    </section>
  );
}
