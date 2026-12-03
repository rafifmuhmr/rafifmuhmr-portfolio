"use client";

import { CheckCircleIcon, DangerCircleIcon } from "@solar-icons/react/linear";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function AdminNotice({ error, successTitle, errorTitle }: { error?: string; successTitle: string; errorTitle: string }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const duration = error ? 8000 : 4000;
    const timeout = window.setTimeout(() => setVisible(false), duration);
    return () => window.clearTimeout(timeout);
  }, [error]);

  if (!visible) return null;

  const Icon = error ? DangerCircleIcon : CheckCircleIcon;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <div
        role={error ? "alert" : "status"}
        className={cn(
          "flex w-full max-w-md items-start gap-2 rounded-lg border bg-card px-4 py-3 text-sm shadow-md",
          error
            ? "border-destructive/40 bg-linear-to-r from-destructive/5 to-destructive/5"
            : "border-emerald-600/40 bg-linear-to-r from-emerald-600/5 to-emerald-600/5",
        )}
      >
        <Icon
          aria-hidden
          className={cn(
            "mt-0.5 size-4 shrink-0",
            error ? "text-destructive" : "text-emerald-700 dark:text-emerald-400",
          )}
        />
        <div className="space-y-1">
          <p className="font-medium text-foreground">
            {error ? errorTitle : successTitle}
          </p>
          <p className="text-muted-foreground">
            {error || "Your changes have been saved."}
          </p>
        </div>
      </div>
    </div>
  );
}
