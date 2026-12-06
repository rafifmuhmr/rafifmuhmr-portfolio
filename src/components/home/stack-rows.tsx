import { useId } from "react";
import { cn } from "@/lib/utils";
import { stackWebsite, type StackGroup } from "@/lib/stack";
import { StackIcon } from "./stack-icon";

export function StackRows({ groups, labels, compact = false }: {
  groups: StackGroup[];
  labels: Record<string, string>;
  compact?: boolean;
}) {
  const idPrefix = useId();
  return (
    <div>
      {groups.map((group, index) => (
        <div key={group.key} className={cn("grid gap-y-3 py-4 first:pt-0 last:pb-0", !compact && "sm:grid-cols-[12rem_minmax(0,1fr)]")}>
          <h3 id={`${idPrefix}-${group.key}`} className="flex items-baseline gap-2 text-sm leading-6 font-medium sm:pr-4">
            <span aria-hidden="true" className="text-sm text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
            {labels[group.key]}
          </h3>
          <ul aria-labelledby={`${idPrefix}-${group.key}`} className={cn("flex min-w-0 flex-wrap gap-3", !compact && "sm:pl-4")}>
            {group.items.map((item) => (
              <li key={item.id} className="flex min-w-0">
                <a href={stackWebsite(item.href)} target="_blank" rel="noopener noreferrer"
                  className="group/stack inline-flex wrap-anywhere min-h-6 items-center gap-2 rounded-md border border-border bg-muted/50 px-2 py-0.5 font-sans text-xs text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                  {item.icon && <StackIcon name={item.icon} />}{item.name || "Untitled tool"}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
