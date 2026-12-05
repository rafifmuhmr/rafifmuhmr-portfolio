import { cn } from "@/lib/utils";

export function AdminDocumentStatus({ published, draft }: { published: boolean; draft: boolean }) {
  const label = published ? "Published" : "Draft";
  return (
    <span title={published && draft ? "Unpublished draft changes exist" : undefined} className={cn(
      "inline-flex rounded-md border px-2 py-1 text-xs",
      published
        ? "border-emerald-600/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
        : "border-amber-600/30 bg-amber-500/10 text-amber-800 dark:text-amber-300",
    )}>
      {label}
    </span>
  );
}
