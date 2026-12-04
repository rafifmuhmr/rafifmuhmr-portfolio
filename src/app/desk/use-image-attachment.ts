"use client";

import { useEffect, useState } from "react";

type ImageRead = { file: File; progress?: number; previewUrl?: string; failed?: boolean };

export function useImageAttachment(file?: File | null) {
  const [read, setRead] = useState<ImageRead>();

  useEffect(() => {
    if (!file) return;

    const reader = new FileReader();
    const started = performance.now();
    let revealTimer: number | undefined;

    reader.onprogress = ({ lengthComputable, loaded, total }) => {
      if (lengthComputable && total > 0) setRead({ file, progress: loaded / total });
    };
    reader.onload = () => {
      const previewUrl = reader.result;
      if (typeof previewUrl !== "string") {
        setRead({ file, failed: true });
        return;
      }
      setRead({ file, progress: 1 });
      // Keep the completion ring visible before revealing fast local reads.
      revealTimer = window.setTimeout(() => setRead({ file, previewUrl }), Math.max(0, 1500 - (performance.now() - started)));
    };
    reader.onerror = () => setRead({ file, failed: true });
    reader.readAsDataURL(file);

    return () => {
      window.clearTimeout(revealTimer);
      reader.onprogress = reader.onload = reader.onerror = null;
      if (reader.readyState === FileReader.LOADING) reader.abort();
    };
  }, [file]);

  const current = read?.file === file ? read : undefined;
  const status = current?.failed ? "error" : file && !current?.previewUrl ? "uploading" : "ready";
  return {
    status,
    previewUrl: current?.previewUrl,
    progress: current?.progress ?? 0,
    progressLabel: "Reading",
    error: current?.failed ? "Could not read image" : undefined,
  } as const;
}
