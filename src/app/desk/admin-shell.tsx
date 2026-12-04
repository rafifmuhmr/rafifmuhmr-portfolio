import type { ReactNode } from "react";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { adminGroups } from "./admin-groups";
import { AdminSidebar } from "./admin-sidebar";

export function AdminShell({ title, description, children }: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <SidebarProvider>
      <AdminSidebar groups={adminGroups} />
      <SidebarInset>
        <div className="grid w-full min-w-0 gap-6 p-6">
          <header className="flex items-start gap-3">
            <SidebarTrigger aria-label="Toggle dashboard sidebar" />
            <div className="grid gap-2">
              <h1 id="admin-title" className="text-2xl font-semibold tracking-tight">{title}</h1>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
          </header>
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
