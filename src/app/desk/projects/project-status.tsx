import { cn } from "@/lib/utils";
import type { ProjectSummary } from "./project-fields";

export function ProjectStatus({ published, draft }: Pick<ProjectSummary, "published" | "draft">) {
  const label = published ? draft ? "Published · Draft changes" : "Published" : "Draft";
  return (
    <span className={cn(
      "inline-flex rounded-md border px-2 py-1 text-xs",
      published
        ? "border-emerald-600/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
        : "border-amber-600/30 bg-amber-500/10 text-amber-800 dark:text-amber-300",
    )}>
      {label}
    </span>
  );
}
