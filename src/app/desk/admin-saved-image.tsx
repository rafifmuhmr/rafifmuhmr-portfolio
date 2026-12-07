"use client";

import type { ReactNode } from "react";
import { AttachmentChip } from "@/components/attachment-chip";

export function AdminSavedImage({ url, label, removed, hasFile, disabled, onRemoveChange, children }: {
  url?: string | null;
  label: string;
  removed?: boolean;
  hasFile?: boolean;
  disabled: boolean;
  onRemoveChange: (removed: boolean) => void;
  children: ReactNode;
}) {
  const extension = url?.match(/\.(jpe?g|png|webp|svg|avif|gif)(?:[?#]|$)/i)?.[1];

  return (
    <>
      {children}
      {url && !removed && !hasFile && (
        <AttachmentChip
          className="justify-self-start"
          name={extension ? `${label}.${extension.toLowerCase()}` : label}
          previewUrl={url}
          onRemove={disabled ? undefined : () => onRemoveChange(true)}
        />
      )}
    </>
  );
}
