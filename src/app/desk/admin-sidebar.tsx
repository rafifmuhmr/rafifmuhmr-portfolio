"use client";

import Image from "next/image";
import Link from "next/link";
import { useContext } from "react";
import { SidebarGroupsContext } from "./sidebar-groups-provider";
import { usePathname } from "next/navigation";
import { BookOpenIcon, BriefcaseIcon, ChevronRightIcon, FilesIcon, LayoutDashboardIcon, UserRoundIcon } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { useDeskHash } from "./use-desk-hash";
import type { AdminGroup } from "./admin-groups";
import { AccountMenu, type AccountSummary } from "./account-menu";

const sectionIcons = {
  portfolio: BriefcaseIcon,
  profile: UserRoundIcon,
  resources: BookOpenIcon,
};

export function AdminSidebar({ groups, account }: { groups: readonly AdminGroup[]; account: AccountSummary | null }) {
  const pathname = usePathname();
  const hash = useDeskHash();
  const location = pathname === "/desk" ? `${pathname}#${hash}` : pathname;
  const overviewActive = pathname === "/desk" && !hash;
  const seoActive = pathname === "/desk/pages" || pathname.startsWith("/desk/pages/");
  const sidebarGroups = useContext(SidebarGroupsContext);
  const { isMobile, setOpenMobile } = useSidebar();

  function isSectionActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function closeMobileSidebar() {
    if (isMobile) setOpenMobile(false);
  }

  return (
    <Sidebar variant="inset">
      <SidebarHeader className="flex-row items-center justify-between">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/desk" />}>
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
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive={overviewActive} render={<Link href="/desk" aria-current={overviewActive ? "page" : undefined} />} onClick={closeMobileSidebar}>
                  <LayoutDashboardIcon aria-hidden />
                  <span>Overview</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Website settings</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive={seoActive} render={<Link href="/desk/pages" aria-current={seoActive ? "page" : undefined} />} onClick={closeMobileSidebar}>
                  <FilesIcon aria-hidden />
                  <span>Page SEO</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Content library</SidebarGroupLabel>
            <SidebarMenu>
              {groups.map(({ id, title, editor, items }) => {
                const Icon = sectionIcons[id];
                const groupActive = pathname === editor?.href || items.some(({ href }) => href && isSectionActive(href)) || (pathname === "/desk" && (
                  hash === id || items.some(({ type }) => hash === `content-${type}`)
                ));
                const override = sidebarGroups?.expanded[id];
                const isOpen = override?.location === location ? override.open : Boolean(override?.open || groupActive);


                return (
                  <Collapsible key={id} open={isOpen}
                    onOpenChange={(open) => sidebarGroups?.setExpanded((current) => ({ ...current, [id]: { location, open } }))}
                    render={<SidebarMenuItem />}>
                    <CollapsibleTrigger render={<SidebarMenuButton type="button" />}>
                      <Icon aria-hidden />
                      <span>{title}</span>
                      <ChevronRightIcon aria-hidden className="ml-auto transition-transform [button[aria-expanded=true]_&]:rotate-90 motion-reduce:transition-none" />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {editor && (
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton isActive={pathname === editor.href}
                              render={<Link href={editor.href} aria-current={pathname === editor.href ? "page" : undefined} />}
                              onClick={closeMobileSidebar}>
                              {editor.label}
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        )}
                        {items.map(({ type, label, href }) => {
                          const active = href ? isSectionActive(href) : pathname === "/desk" && hash === `content-${type}`;
                          const link = href
                            ? <Link href={href} aria-current={active ? "page" : undefined} />
                            : <a href={`/desk#content-${type}`} aria-current={active ? "location" : undefined} />;
                          return (
                            <SidebarMenuSubItem key={type}>
                              <SidebarMenuSubButton isActive={active}
                                render={link}
                                onClick={closeMobileSidebar}>
                                {label}
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          );
                        })}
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
        {account && <AccountMenu account={account} />}
      </SidebarFooter>
    </Sidebar>
  );
}
