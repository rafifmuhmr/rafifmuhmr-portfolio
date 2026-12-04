import type { ReactNode } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AdminHeading } from "./admin-heading";
import { adminGroups } from "./admin-groups";
import { AdminSidebar } from "./admin-sidebar";
import { getAdminSession } from "./auth";
import { getProfilePhoto } from "@/lib/profile-photo";
import { site } from "@/config/site";

export async function AdminShell({ title, description, headingAction, children }: {
  title?: string;
  description?: string;
  headingAction?: ReactNode;
  children: ReactNode;
}) {
  const [session, photo] = await Promise.all([getAdminSession(), getProfilePhoto()]);
  const account = session ? { name: site.owner, email: session.user.email, photo } : null;
  return (
    <SidebarProvider className="md:h-dvh md:min-h-0 md:overflow-hidden">
      <AdminSidebar groups={adminGroups} account={account} />
      <SidebarInset className="min-w-0 md:min-h-0 md:overflow-y-auto md:overscroll-contain">
        <div className="grid w-full min-w-0 gap-6 p-6">
          {title && <AdminHeading title={title} description={description} action={headingAction} />}
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
