import type { Metadata } from "next";
import { SidebarGroupsProvider } from "./sidebar-groups-provider";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <SidebarGroupsProvider>{children}</SidebarGroupsProvider>;
}
