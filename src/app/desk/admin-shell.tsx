import type { ReactNode } from "react";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { adminGroups } from "./admin-groups";
import { AdminSidebar } from "./admin-sidebar";
import { getAdminSession } from "./auth";
import { getProfilePhoto } from "@/lib/profile-photo";
import { site } from "@/config/site";

export async function AdminShell({ title, description, children }: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  const [session, photo] = await Promise.all([getAdminSession(), getProfilePhoto()]);
  const account = session ? { name: site.owner, email: session.user.email, photo } : null;
  return (
    <SidebarProvider>
      <AdminSidebar groups={adminGroups} account={account} />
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
