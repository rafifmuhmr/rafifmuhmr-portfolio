"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenIcon, BriefcaseIcon, ChevronRightIcon, FilesIcon, UserRoundIcon } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { SignOutButton } from "./sign-out-button";

const sectionIcons = {
  portfolio: BriefcaseIcon,
  profile: UserRoundIcon,
  resources: BookOpenIcon,
};

type SidebarSection = {
  id: keyof typeof sectionIcons;
  title: string;
  items: { type: string; label: string }[];
};

export function AdminSidebar({ groups }: { groups: readonly SidebarSection[] }) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  function closeMobileSidebar() {
    if (isMobile) setOpenMobile(false);
  }

  return (
    <Sidebar variant="inset">
      <SidebarHeader className="flex-row items-center justify-between">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/admin" />}>
              <Image src="/rafifmuhmr-logo.svg" alt="" width={32} height={32} className="size-8" />
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">rafifmuhmr</span>
                <span className="truncate text-xs text-muted-foreground">Portfolio admin</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarTrigger className="md:hidden" aria-label="Close dashboard sidebar" />
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Dashboard sections">
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive={pathname === "/admin/pages"} render={<Link href="/admin/pages" aria-current={pathname === "/admin/pages" ? "page" : undefined} />} onClick={closeMobileSidebar}>
                  <FilesIcon aria-hidden />
                  <span>Website pages</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton isActive={pathname === "/admin/about"} render={<Link href="/admin/about" aria-current={pathname === "/admin/about" ? "page" : undefined} />} onClick={closeMobileSidebar}>
                  <UserRoundIcon aria-hidden />
                  <span>About profile</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Content</SidebarGroupLabel>
            <SidebarMenu>
              {groups.map(({ id, title, items }, index) => {
                const Icon = sectionIcons[id];

                return (
                  <Collapsible key={id} defaultOpen={index === 0} render={<SidebarMenuItem />}>
                    <SidebarMenuButton render={<a href={`/admin#${id}`} />} onClick={closeMobileSidebar}>
                      <Icon aria-hidden />
                      <span>{title}</span>
                    </SidebarMenuButton>
                    <CollapsibleTrigger render={<SidebarMenuAction className="aria-expanded:rotate-90" />} aria-label={`Toggle ${title} links`}>
                      <ChevronRightIcon aria-hidden />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {items.map(({ type, label }) => (
                          <SidebarMenuSubItem key={type}>
                            <SidebarMenuSubButton render={<a href={`/admin#content-${type}`} />} onClick={closeMobileSidebar}>
                              {label}
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </Collapsible>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        </nav>
      </SidebarContent>
      <SidebarFooter>
        <SignOutButton />
      </SidebarFooter>
    </Sidebar>
  );
}
