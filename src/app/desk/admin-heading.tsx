import type { ReactNode } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function AdminHeading({ title, description, action }: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 lg:grid-cols-[auto_minmax(0,1fr)_auto]">
      <SidebarTrigger aria-label="Toggle dashboard sidebar" />
      <div className="grid gap-2">
        <h1 id="admin-title" className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="col-span-2 min-w-0 lg:col-span-1">{action}</div>}
    </header>
  );
}
